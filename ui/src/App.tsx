// SPDX-License-Identifier: Apache-2.0
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHECK_STAGES, REGISTER_STAGES, type ClaimGuardBackend, type Insurer, type PublicLedgerView } from "./chain/types";
import { SimulatorBackend } from "./chain/simulator";
import { MidnightBackend } from "./chain/midnight";
import { ADMIN, INSURERS } from "./chain/identities";
import { normalizeClaimInput, validateClaimInput, type RawClaimInput, type NormalizedClaim } from "../../api/src/normalize";
import { toClaimData, toHex } from "../../contract/src/encode";
import { pureCircuits } from "../../contract/src/managed/claimguard/contract/index.js";
import { friendlyError } from "./errors";
import { loadOps, saveOps, clearOps, DEMO_KEY, type DemoOp } from "./demoStore";
import { readPepper } from "../../api/src/pepper";
import demoClaims from "./demoClaims.json";

type Tab = "inbox" | "check" | "ledger" | "admin";
type Outcome = "new" | "dup" | "already";
type CheckResult = { claimId?: string; outcome: Outcome; fingerprint: string; insurerId: string; at: Date; previousAt?: Date };
type Busy = { title: string; stage: number; stages: readonly string[] } | null;

const PEPPER = import.meta.env.VITE_CLAIMGUARD_PEPPER ?? "demo-pepper-change-me";
const BACKEND = (import.meta.env.VITE_BACKEND ?? "simulator") as "simulator" | "midnight";
const DEMO_SETUP_IDS = ["ceylon-shield", "island-mutual"];
const short = (hex: string, n = 10) => (hex.length > 2 * n ? `${hex.slice(0, n)}…${hex.slice(-6)}` : hex);
const time = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const EMPTY: RawClaimInput = { vehicleNo: "", incidentDate: "", policeRef: "" };
const insurerName = (id: string) => INSURERS.find((i) => i.id === id)?.name ?? id;
const fingerprintFor = (norm: NormalizedClaim) => toHex(pureCircuits.fingerprintOf(toClaimData(norm, PEPPER)));

// Check the pepper once at startup so a bad .env shows a clear message instead of a blank page.
const PEPPER_ERROR: string | null = (() => {
  try { readPepper({ CLAIMGUARD_PEPPER: PEPPER }); return null; }
  catch (e) {
    const msg = (e as Error).message.replace("CLAIMGUARD_PEPPER", "VITE_CLAIMGUARD_PEPPER (ui/.env)");
    return `Configuration problem: ${msg.endsWith(".") ? msg : msg + "."} Then restart yarn dev.`;
  }
})();

function ProofSteps({ busy }: { busy: NonNullable<Busy> }) {
  return (
    <div className="steps" role="status" aria-live="polite">
      <div className="steps-title"><span className="spinner" /> {busy.title}</div>
      <ol>
        {busy.stages.map((s, i) => (
          <li key={s} className={i < busy.stage ? "done" : i === busy.stage ? "active" : ""}>
            <span className="dot">{i < busy.stage ? "✓" : i + 1}</span>{s}
          </li>
        ))}
      </ol>
      {BACKEND === "simulator" && <small className="muted">Simulator: timings imitate a real proof. The contract logic is real.</small>}
    </div>
  );
}

function ResultCard({ r }: { r: CheckResult }) {
  if (r.outcome === "already")
    return <div className="result again"><b>You already checked this claim</b> at {time(r.previousAt!)}. Nothing was sent to the chain again, so other insurers' results stay accurate.</div>;
  if (r.outcome === "dup")
    return <div className="result dup"><b>Possible duplicate.</b> Another registered insurer has already filed a claim for this accident. Contact them through the consortium before paying out.</div>;
  return <div className="result new"><b>New claim registered.</b> No other insurer has filed this accident. Its fingerprint is now on the ledger.</div>;
}

export default function App() {
  const [backend, setBackend] = useState<ClaimGuardBackend | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [actingAs, setActingAs] = useState<Insurer>(INSURERS[0]);
  const [tab, setTab] = useState<Tab>("inbox");
  const [ledgerView, setLedgerView] = useState<PublicLedgerView | null>(null);
  const [registered, setRegistered] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState<RawClaimInput>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof RawClaimInput, boolean>>>({});
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [activeClaimId, setActiveClaimId] = useState<string | undefined>();
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<CheckResult | null>(null);
  const [history, setHistory] = useState<CheckResult[]>([]);
  const [showIntro, setShowIntro] = useState(true);
  const ops = useRef<DemoOp[]>([]);
  const bootGen = useRef(0);          // ignores results of an older boot that finishes late
  const syncPending = useRef(false);  // another tab changed the demo while we were busy
  const locked = !!busy || !backend || !!PEPPER_ERROR;

  const record = (op: DemoOp) => {
    ops.current = [...ops.current, op];
    if (BACKEND === "simulator") saveOps(ops.current);
  };

  const refresh = useCallback(async (b: ClaimGuardBackend) => {
    setLedgerView(await b.readLedger());
    const reg: Record<string, boolean> = {};
    for (const i of INSURERS) reg[i.id] = await b.isRegistered(i.publicKey);
    setRegistered(reg);
  }, []);

  const boot = useCallback(async (fresh = false) => {
    const gen = ++bootGen.current;
    const stale = () => gen !== bootGen.current;
    setInitError(null); setError(null); setLastResult(null); setBackend(null);
    if (fresh) clearOps();
    try {
      if (BACKEND === "midnight") {
        const b = await MidnightBackend.connect();
        if (stale()) return;
        setBackend(b); await refresh(b);
        return;
      }
      const b = await SimulatorBackend.create(ADMIN);
      // Replay saved demo actions through the real contract so a page reload loses nothing.
      const saved = fresh ? [] : loadOps();
      const rebuilt: CheckResult[] = [];
      for (const op of saved) {
        const ins = INSURERS.find((i) => i.id === op.insurerId);
        if (!ins) continue;
        if (op.t === "register") await b.registerInsurer(ADMIN, ins.publicKey, { fast: true });
        else {
          const norm = normalizeClaimInput(op.form);
          const dup = await b.submitClaim(ins, toClaimData(norm, PEPPER), { fast: true });
          rebuilt.unshift({ claimId: op.claimId, outcome: dup ? "dup" : "new", fingerprint: fingerprintFor(norm), insurerId: ins.id, at: new Date(op.at) });
        }
      }
      if (stale()) return;
      ops.current = saved;
      setHistory(rebuilt);
      setBackend(b);
      await refresh(b);
    } catch (e) {
      if (stale()) return;
      clearOps(); // a corrupt save should never block the demo
      setInitError(friendlyError(e));
    }
  }, [refresh]);

  useEffect(() => { void boot(); }, [boot]);

  // Two tabs on the same computer share one simulator: when the other tab saves an action,
  // replay it here so both tabs see the same ledger (e.g. one tab per insurer).
  useEffect(() => {
    if (BACKEND !== "simulator") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== DEMO_KEY) return;
      if (busy) { syncPending.current = true; return; }
      void boot();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [boot, busy]);
  useEffect(() => {
    if (!busy && syncPending.current) { syncPending.current = false; void boot(); }
  }, [busy, boot]);

  const fieldErrors = useMemo(() => validateClaimInput(form, triedSubmit), [form, triedSubmit]);
  const preview = useMemo((): { norm?: NormalizedClaim; fp?: string } => {
    if (PEPPER_ERROR || Object.keys(validateClaimInput(form, true)).length) return {};
    try {
      const norm = normalizeClaimInput(form);
      return { norm, fp: fingerprintFor(norm) };
    } catch {
      return {}; // never crash the page on unexpected input; the field errors explain it
    }
  }, [form]);
  const showErr = (k: keyof RawClaimInput) => (touched[k] || triedSubmit) && fieldErrors[k];

  const registerMany = async (list: Insurer[]) => {
    if (!backend) return;
    setError(null);
    try {
      for (const ins of list) {
        if (await backend.isRegistered(ins.publicKey)) continue;
        const title = `Registering ${ins.name}`;
        setBusy({ title, stage: 0, stages: REGISTER_STAGES });
        await backend.registerInsurer(ADMIN, ins.publicKey, { onStage: (stage) => setBusy({ title, stage, stages: REGISTER_STAGES }) });
        record({ t: "register", insurerId: ins.id });
      }
      await refresh(backend);
    } catch (e) { setError(friendlyError(e)); }
    finally { setBusy(null); }
  };

  const submit = async () => {
    setTriedSubmit(true);
    if (!backend || busy || !preview.norm || !preview.fp) return;
    setError(null); setLastResult(null);
    const fp = preview.fp;

    // Same insurer, same accident: answer from this insurer's own records. No transaction,
    // so the shared ledger's duplicate count is not polluted by an insurer re-checking itself.
    const mine = history.find((h) => h.insurerId === actingAs.id && h.fingerprint === fp && h.outcome !== "already");
    if (mine) {
      setLastResult({ claimId: activeClaimId, outcome: "already", fingerprint: fp, insurerId: actingAs.id, at: new Date(), previousAt: mine.at });
      return;
    }

    const title = "Checking for duplicates privately";
    setBusy({ title, stage: 0, stages: CHECK_STAGES });
    try {
      const dup = await backend.submitClaim(actingAs, toClaimData(preview.norm, PEPPER), { onStage: (stage) => setBusy({ title, stage, stages: CHECK_STAGES }) });
      const at = new Date();
      const r: CheckResult = { claimId: activeClaimId, outcome: dup ? "dup" : "new", fingerprint: fp, insurerId: actingAs.id, at };
      record({ t: "check", insurerId: actingAs.id, form, claimId: activeClaimId, at: at.toISOString() });
      setLastResult(r);
      setHistory((h) => [r, ...h]);
      await refresh(backend);
    } catch (e) {
      setError(friendlyError(e));
    } finally { setBusy(null); }
  };

  const setField = (k: keyof RawClaimInput, v: string) => { setForm((f) => ({ ...f, [k]: v })); setActiveClaimId(undefined); setLastResult(null); };
  const resetForm = (f: RawClaimInput, claimId?: string) => { setForm(f); setActiveClaimId(claimId); setTouched({}); setTriedSubmit(false); setLastResult(null); setError(null); };
  const openClaim = (c: (typeof demoClaims)[number]) => { resetForm({ vehicleNo: c.vehicleNo, incidentDate: c.incidentDate, policeRef: c.policeRef }, c.id); setTab("check"); };

  const myClaims = demoClaims.filter((c) => c.insurer === actingAs.id);
  const myHistory = history.filter((h) => h.insurerId === actingAs.id);
  const latestByClaim = new Map<string, CheckResult>();
  for (const h of [...myHistory].reverse()) if (h.claimId && h.outcome !== "already") latestByClaim.set(h.claimId, h);
  const demoSetUp = DEMO_SETUP_IDS.every((id) => registered[id]);
  const demoInsurers = INSURERS.filter((i) => DEMO_SETUP_IDS.includes(i.id));

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><img src="/logo.svg" alt="" /><div><b>ClaimGuard LK</b><span>Private duplicate-claim check on Midnight</span></div></div>
        <div className="acting">
          <label htmlFor="acting">Acting as</label>
          <select id="acting" value={actingAs.id} disabled={!!busy} onChange={(e) => { setActingAs(INSURERS.find((i) => i.id === e.target.value)!); resetForm(EMPTY); }}>
            {INSURERS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <span className={`pill ${registered[actingAs.id] ? "ok" : "warn"}`}>{registered[actingAs.id] ? "Registered" : "Not registered"}</span>
        </div>
        <div className="status">
          <span className={`pill ${backend ? "ok" : "warn"}`}>{BACKEND === "simulator" ? "Simulator (in-browser contract)" : "Midnight network"}</span>
          <code title="Your public key (hash of your secret key)">{short(toHex(actingAs.publicKey), 6)}</code>
        </div>
      </header>

      {PEPPER_ERROR && <div className="banner error">{PEPPER_ERROR}</div>}
      {initError && <div className="banner error">{initError} <button onClick={() => boot(true)}>Start fresh</button></div>}
      {!initError && backend && !demoSetUp && BACKEND === "simulator" && (
        <div className="banner info">
          <span>Demo not set up yet: no insurers are registered.</span>
          <button className="primary" disabled={locked} onClick={() => registerMany(demoInsurers)}>Set up demo (register Ceylon Shield + Island Mutual)</button>
        </div>
      )}

      <nav className="tabs">
        {([["inbox", "Claims inbox"], ["check", "Check a claim"], ["ledger", "Public ledger"], ["admin", "Admin"]] as [Tab, string][]).map(([t, label]) =>
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{label}</button>)}
      </nav>

      {busy && <ProofSteps busy={busy} />}
      {error && <div className="banner error">{error}</div>}

      <main>
        {tab === "inbox" && (
          <>
            {showIntro && (
              <section className="howto">
                <div><span className="num">1</span><b>Enter 3 claim details</b><p>Vehicle number, incident date and police reference stay on your computer.</p></div>
                <div><span className="num">2</span><b>Only a fingerprint is shared</b><p>A zero-knowledge proof sends a one-way hash. Not even your company name.</p></div>
                <div><span className="num">3</span><b>Get yes or no</b><p>Has another insurer already filed this accident? Investigate before paying.</p></div>
                <button className="close" aria-label="Hide" onClick={() => setShowIntro(false)}>×</button>
              </section>
            )}
            <section className="card">
              <h2>{actingAs.name}: incoming motor claims</h2>
              <p className="muted">Mock back-office data (fictional). It stays inside {actingAs.name}; only a fingerprint is ever sent to the chain.</p>
              {myClaims.length === 0 ? <p className="empty">No claims in this inbox yet.</p> : (
                <table>
                  <thead><tr><th>Claim</th><th>Customer</th><th>Vehicle</th><th>Date</th><th>Police ref</th><th>Amount</th><th>ClaimGuard</th><th></th></tr></thead>
                  <tbody>{myClaims.map((c) => {
                    const r = latestByClaim.get(c.id);
                    return (
                      <tr key={c.id}>
                        <td>{c.id}</td><td>{c.customer}</td><td>{c.vehicleNo}</td><td>{c.incidentDate}</td><td>{c.policeRef}</td><td>{c.amount}</td>
                        <td>{r ? <span className={`pill ${r.outcome === "dup" ? "warn" : "ok"}`}>{r.outcome === "dup" ? "Possible duplicate" : "No duplicate"}</span> : <span className="muted">Not checked</span>}</td>
                        <td><button disabled={locked} onClick={() => openClaim(c)}>Check for duplicates</button></td>
                      </tr>);
                  })}</tbody>
                </table>)}
            </section>
            <section className="card">
              <h2>Your recent checks</h2>
              <p className="muted">Kept only in {actingAs.name}'s own records. The chain does not know these checks were yours.</p>
              {myHistory.length === 0 ? <p className="empty">No checks yet. Pick a claim above.</p> : (
                <table>
                  <thead><tr><th>Time</th><th>Claim</th><th>Fingerprint</th><th>Result</th></tr></thead>
                  <tbody>{myHistory.slice(0, 10).map((h, i) => (
                    <tr key={i}><td>{time(h.at)}</td><td>{h.claimId ?? "manual entry"}</td><td><code className="fp">{short(h.fingerprint, 8)}</code></td>
                      <td><span className={`pill ${h.outcome === "dup" ? "warn" : h.outcome === "already" ? "info" : "ok"}`}>{h.outcome === "dup" ? "Possible duplicate" : h.outcome === "already" ? "Already checked" : "New claim"}</span></td></tr>))}
                  </tbody>
                </table>)}
            </section>
          </>
        )}

        {tab === "check" && (
          <div className="grid">
            <section className="card">
              <h2>Check a claim {activeClaimId && <small className="muted">({activeClaimId})</small>}</h2>
              {([["vehicleNo", "Vehicle number", "CAB-1234"], ["incidentDate", "Incident date", "2026-11-28 or 28/11/2026"], ["policeRef", "Police report reference", "KDY/2026/0451"]] as [keyof RawClaimInput, string, string][]).map(([k, label, ph]) => (
                <label key={k}>{label}
                  <input value={form[k]} placeholder={ph} disabled={!!busy} aria-invalid={!!showErr(k)}
                    className={showErr(k) ? "invalid" : ""}
                    onChange={(e) => setField(k, e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, [k]: true }))}
                    onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} />
                  {showErr(k) && <span className="field-error">{fieldErrors[k]}</span>}
                </label>
              ))}
              <div className="row">
                <button className="primary" disabled={locked} onClick={submit}>{busy ? "Checking…" : "Check for duplicates"}</button>
                <button disabled={!!busy} onClick={() => resetForm({ vehicleNo: "CAB 1234", incidentDate: "2026-11-28", policeRef: "KDY/2026/0451" })}>Load demo claim</button>
                <button disabled={!!busy} onClick={() => resetForm(EMPTY)}>Clear</button>
              </div>
              {lastResult && <ResultCard r={lastResult} />}
              {!registered[actingAs.id] && <p className="muted">Tip: {actingAs.name} is not registered yet. Go to <a onClick={() => setTab("admin")}>Admin</a> first.</p>}
            </section>

            <section className="card privacy">
              <h2>What the chain sees</h2>
              <div className="cols">
                <div>
                  <h3>You entered (stays private)</h3>
                  <dl>
                    <dt>Vehicle</dt><dd>{form.vehicleNo || "…"}</dd>
                    <dt>Date</dt><dd>{form.incidentDate || "…"}</dd>
                    <dt>Police ref</dt><dd>{form.policeRef || "…"}</dd>
                    <dt>Normalized</dt><dd><code>{preview.norm ? `${preview.norm.vehicleNo} · ${preview.norm.incidentDate} · ${preview.norm.policeRef}` : "…"}</code></dd>
                    <dt>Insurer</dt><dd>{actingAs.name}</dd>
                  </dl>
                </div>
                <div>
                  <h3>The chain sees (public)</h3>
                  <dl>
                    <dt>Fingerprint</dt><dd><code className="fp">{preview.fp ?? "…"}</code></dd>
                    <dt>Result</dt><dd>{lastResult && lastResult.outcome !== "already" ? (lastResult.outcome === "dup" ? "duplicate = true" : "duplicate = false") : "…"}</dd>
                    <dt>Who checked</dt><dd>"some registered insurer" (Merkle proof, no name)</dd>
                  </dl>
                </div>
              </div>
              <p className="muted">The fingerprint is a hash of the normalized fields plus a secret pepper shared by insurers, computed with the contract's own <code>fingerprintOf</code> circuit.</p>
            </section>
          </div>
        )}

        {tab === "ledger" && (
          <section className="card">
            <h2>Public ledger state</h2>
            <p className="muted">Everything here is public. Notice there are no names, vehicle numbers or insurer identities.</p>
            {!ledgerView ? <p className="empty"><span className="spinner" /> Loading…</p> : (
              <>
                <div className="stats">
                  <div><b>{ledgerView.fingerprints.length}</b><span>claims registered</span></div>
                  <div><b>{ledgerView.totalChecks.toString()}</b><span>checks run</span></div>
                  <div><b>{ledgerView.duplicatesFound.toString()}</b><span>possible duplicates caught</span></div>
                </div>
                <h3>Claim fingerprints</h3>
                {ledgerView.fingerprints.length === 0 ? <p className="empty">Nothing here yet. Check a claim first.</p> :
                  <ul className="mono">{ledgerView.fingerprints.map((f) => <li key={f}>{f}</li>)}</ul>}
                <h3>Registered insurers</h3>
                <p>Merkle root only: <code>{short(ledgerView.insurerTreeRoot, 12)}</code></p>
                <h3>Admin key hash</h3>
                <p><code>{short(ledgerView.adminKey, 12)}</code></p>
              </>)}
          </section>
        )}

        {tab === "admin" && (
          <section className="card">
            <h2>Consortium admin</h2>
            <p className="muted">The admin registers each insurer's <b>public key</b>. In the real app each insurer generates its secret key in its own browser and sends only the public key.</p>
            <table>
              <thead><tr><th>Insurer</th><th>Public key</th><th>Status</th><th></th></tr></thead>
              <tbody>{INSURERS.map((i) => (
                <tr key={i.id}><td>{i.name}</td><td><code>{short(toHex(i.publicKey), 8)}</code></td>
                  <td><span className={`pill ${registered[i.id] ? "ok" : "warn"}`}>{registered[i.id] ? "Registered" : "Not registered"}</span></td>
                  <td><button disabled={!!registered[i.id] || locked} onClick={() => registerMany([i])}>Register</button></td></tr>))}
              </tbody>
            </table>
            {BACKEND === "simulator" && (
              <div className="row">
                <button className="primary" disabled={locked || demoSetUp} onClick={() => registerMany(demoInsurers)}>Set up demo</button>
                <button disabled={!!busy} onClick={() => { if (confirm("Reset the simulator? All registrations and checks will be cleared.")) { setHistory([]); void boot(true); } }}>Reset simulator (fresh contract)</button>
              </div>
            )}
          </section>
        )}
      </main>
      <footer>Test networks only · Fictional demo data · Apache-2.0</footer>
    </div>
  );
}
