// SPDX-License-Identifier: Apache-2.0
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ClaimGuardBackend, Insurer, PublicLedgerView } from "./chain/types";
import { SimulatorBackend } from "./chain/simulator";
import { MidnightBackend } from "./chain/midnight";
import { ADMIN, INSURERS } from "./chain/identities";
import { normalizeClaimInput, type RawClaimInput, type NormalizedClaim } from "../../api/src/normalize";
import { toClaimData, toHex } from "../../contract/src/encode";
import { pureCircuits } from "../../contract/src/managed/claimguard/contract/index.js";
import { friendlyError } from "./errors";
import demoClaims from "./demoClaims.json";

type Tab = "inbox" | "check" | "ledger" | "admin";
type CheckResult = { claimId?: string; duplicate: boolean; fingerprint: string; insurer: string; at: Date };

const PEPPER = import.meta.env.VITE_CLAIMGUARD_PEPPER ?? "demo-pepper-change-me";
const BACKEND = (import.meta.env.VITE_BACKEND ?? "simulator") as "simulator" | "midnight";
const short = (hex: string, n = 10) => (hex.length > 2 * n ? `${hex.slice(0, n)}…${hex.slice(-6)}` : hex);
const EMPTY: RawClaimInput = { vehicleNo: "", incidentDate: "", policeRef: "" };

export default function App() {
  const [backend, setBackend] = useState<ClaimGuardBackend | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [actingAs, setActingAs] = useState<Insurer>(INSURERS[0]);
  const [tab, setTab] = useState<Tab>("inbox");
  const [ledgerView, setLedgerView] = useState<PublicLedgerView | null>(null);
  const [registered, setRegistered] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState<RawClaimInput>(EMPTY);
  const [activeClaimId, setActiveClaimId] = useState<string | undefined>();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<CheckResult | null>(null);
  const [history, setHistory] = useState<CheckResult[]>([]);

  const boot = useCallback(async () => {
    setInitError(null);
    try {
      const b = BACKEND === "midnight" ? await MidnightBackend.connect() : await SimulatorBackend.create(ADMIN);
      setBackend(b);
      setLedgerView(await b.readLedger());
      setRegistered({});
      setHistory([]);
      setLastResult(null);
    } catch (e) {
      setInitError(friendlyError(e));
    }
  }, []);

  useEffect(() => { void boot(); }, [boot]);

  const refresh = useCallback(async (b: ClaimGuardBackend) => {
    setLedgerView(await b.readLedger());
    const reg: Record<string, boolean> = {};
    for (const i of INSURERS) reg[i.id] = await b.isRegistered(i.publicKey);
    setRegistered(reg);
  }, []);

  // Live preview of normalization + fingerprint ("what the chain sees")
  const preview = useMemo((): { norm?: NormalizedClaim; fp?: string; err?: string } => {
    if (!form.vehicleNo && !form.incidentDate && !form.policeRef) return {};
    try {
      const norm = normalizeClaimInput(form);
      return { norm, fp: toHex(pureCircuits.fingerprintOf(toClaimData(norm, PEPPER))) };
    } catch (e) {
      return { err: (e as Error).message };
    }
  }, [form]);

  const register = async (ins: Insurer) => {
    if (!backend) return;
    setError(null); setBusy(`Registering ${ins.name}… generating privacy proof`);
    try { await backend.registerInsurer(ADMIN, ins.publicKey); await refresh(backend); }
    catch (e) { setError(friendlyError(e)); }
    finally { setBusy(null); }
  };

  const submit = async () => {
    if (!backend || !preview.norm || !preview.fp) return;
    setError(null); setLastResult(null); setBusy("Generating privacy proof…");
    try {
      const duplicate = await backend.submitClaim(actingAs, toClaimData(preview.norm, PEPPER));
      const r: CheckResult = { claimId: activeClaimId, duplicate, fingerprint: preview.fp, insurer: actingAs.name, at: new Date() };
      setLastResult(r);
      setHistory((h) => [r, ...h]);
      await refresh(backend);
    } catch (e) {
      setError(friendlyError(e));
    } finally { setBusy(null); }
  };

  const openClaim = (c: (typeof demoClaims)[number]) => {
    setForm({ vehicleNo: c.vehicleNo, incidentDate: c.incidentDate, policeRef: c.policeRef });
    setActiveClaimId(c.id); setLastResult(null); setError(null); setTab("check");
  };

  const myClaims = demoClaims.filter((c) => c.insurer === actingAs.id);
  const checkedIds = new Map(history.filter((h) => h.claimId && h.insurer === actingAs.name).map((h) => [h.claimId!, h]));

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><img src="/logo.svg" alt="" /><div><b>ClaimGuard LK</b><span>Private duplicate-claim check on Midnight</span></div></div>
        <div className="acting">
          <label>Acting as</label>
          <select value={actingAs.id} onChange={(e) => { setActingAs(INSURERS.find((i) => i.id === e.target.value)!); setLastResult(null); setError(null); }}>
            {INSURERS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <span className={`pill ${registered[actingAs.id] ? "ok" : "warn"}`}>{registered[actingAs.id] ? "Registered" : "Not registered"}</span>
        </div>
        <div className="status">
          <span className={`pill ${backend ? "ok" : "warn"}`}>{BACKEND === "simulator" ? "Simulator (in-browser contract)" : "Midnight network"}</span>
          <code title="Your public key (hash of secret key)">{short(toHex(actingAs.publicKey), 6)}</code>
        </div>
      </header>

      {initError && <div className="banner error">{initError} <button onClick={boot}>Retry</button></div>}

      <nav className="tabs">
        {([["inbox", "Claims inbox"], ["check", "Check a claim"], ["ledger", "Public ledger"], ["admin", "Admin"]] as [Tab, string][]).map(([t, label]) =>
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{label}</button>)}
      </nav>

      {busy && <div className="banner busy"><span className="spinner" /> {busy}</div>}
      {error && <div className="banner error">{error}</div>}

      <main>
        {tab === "inbox" && (
          <section className="card">
            <h2>{actingAs.name}: incoming motor claims</h2>
            <p className="muted">Mock back-office data (fictional). This stays inside {actingAs.name}; only a fingerprint is ever sent to the chain.</p>
            {myClaims.length === 0 ? <p className="empty">No claims in this inbox yet.</p> : (
              <table>
                <thead><tr><th>Claim</th><th>Customer</th><th>Vehicle</th><th>Date</th><th>Police ref</th><th>Amount</th><th>ClaimGuard</th><th></th></tr></thead>
                <tbody>{myClaims.map((c) => {
                  const r = checkedIds.get(c.id);
                  return (
                    <tr key={c.id}>
                      <td>{c.id}</td><td>{c.customer}</td><td>{c.vehicleNo}</td><td>{c.incidentDate}</td><td>{c.policeRef}</td><td>{c.amount}</td>
                      <td>{r ? <span className={`pill ${r.duplicate ? "warn" : "ok"}`}>{r.duplicate ? "Possible duplicate" : "Registered"}</span> : <span className="muted">Not checked</span>}</td>
                      <td><button onClick={() => openClaim(c)}>Check for duplicates</button></td>
                    </tr>);
                })}</tbody>
              </table>)}
          </section>
        )}

        {tab === "check" && (
          <div className="grid">
            <section className="card">
              <h2>Check a claim {activeClaimId && <small className="muted">({activeClaimId})</small>}</h2>
              <label>Vehicle number<input value={form.vehicleNo} placeholder="CAB-1234" onChange={(e) => { setForm({ ...form, vehicleNo: e.target.value }); setActiveClaimId(undefined); }} /></label>
              <label>Incident date<input value={form.incidentDate} placeholder="2026-11-28" onChange={(e) => { setForm({ ...form, incidentDate: e.target.value }); setActiveClaimId(undefined); }} /></label>
              <label>Police report reference<input value={form.policeRef} placeholder="KDY/2026/0451" onChange={(e) => { setForm({ ...form, policeRef: e.target.value }); setActiveClaimId(undefined); }} /></label>
              {preview.err && <p className="field-error">{preview.err}</p>}
              <div className="row">
                <button className="primary" disabled={!preview.fp || !!busy || !backend} onClick={submit}>Check for duplicates</button>
                <button onClick={() => { setForm({ vehicleNo: "CAB 1234", incidentDate: "2026-11-28", policeRef: "KDY/2026/0451" }); setActiveClaimId(undefined); }}>Load demo claim</button>
                <button onClick={() => { setForm(EMPTY); setActiveClaimId(undefined); setLastResult(null); }}>Clear</button>
              </div>
              {lastResult && (
                <div className={`result ${lastResult.duplicate ? "dup" : "new"}`}>
                  {lastResult.duplicate
                    ? <><b>Possible duplicate.</b> Another registered insurer has already filed a claim for this accident. Contact them through the consortium before paying out.</>
                    : <><b>New claim registered.</b> No other insurer has filed this accident. Its fingerprint is now on the ledger.</>}
                </div>
              )}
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
                    <dt>Result</dt><dd>{lastResult ? (lastResult.duplicate ? "duplicate = true" : "duplicate = false") : "…"}</dd>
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
                  <td><button disabled={!!registered[i.id] || !!busy || !backend} onClick={() => register(i)}>Register</button></td></tr>))}
              </tbody>
            </table>
            {BACKEND === "simulator" && <p className="row"><button onClick={boot}>Reset simulator (fresh contract)</button></p>}
          </section>
        )}
      </main>
      <footer>Test networks only · Fictional demo data · Apache-2.0</footer>
    </div>
  );
}
