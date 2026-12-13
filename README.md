# ClaimGuard LK

**A shared duplicate-claim checker for Sri Lankan insurers, built on Midnight. Only a hash fingerprint is shared; customer data, and even the identity of the insurer asking, stay private.**

UniHack 2026 (CoinCeylon) · Theme: Blockchain for Real-World Adoption · License: Apache 2.0

> **🎥 Demo video:** **[https://youtu.be/-pb3MDuq3EU](https://youtu.be/-pb3MDuq3EU)**
>
> **⚡ Judges' quick start:** needs only **Node.js 22.12+**. No wallet, no Docker, no Compact compiler.
> ```bash
> npm install && npm test && npm run dev
> ```
> Then open http://localhost:5173 and follow [Testing the app](#7-testing-the-app-5-minutes).

![Duplicate found](docs/screenshots/duplicate.png)

---

## Contents
1. [Project overview](#1-project-overview)
2. [Key features](#2-key-features)
3. [Target audience](#3-target-audience)
4. [Technical overview (Midnight integration)](#4-technical-overview)
5. [Viability and sustainability](#5-viability-and-sustainability)
6. [Setup instructions](#6-setup-instructions)
7. [Testing the app (5 minutes)](#7-testing-the-app-5-minutes)
8. [Automated tests](#8-automated-tests)
9. [Limitations and next steps](#9-limitations-and-next-steps)

---

## 1. Project overview

### The problem
One car accident can be claimed from **two insurers**. Each insurer checks only its own records, finds nothing wrong, and pays. Honest customers cover the loss through higher premiums.

Insurers can't simply compare claim lists, because claims contain personal data (names, NIC numbers, addresses, amounts) and are commercially sensitive. Sri Lanka's regulator recognises the problem: in **February 2026** the IRCSL and the Credit Information Bureau (CRIB) launched a Centralised Insurance Data Repository, partly to spot multiple claims for the same incident across insurers. That approach pools data in one central database. Meanwhile, the core of the **Personal Data Protection Act No. 9 of 2022 takes effect on 1 January 2027**, raising the bar for sharing personal data. Sources: [docs/research.md](docs/research.md).

### Our solution
Insurers share a **fingerprint, not the data**. Each insurer turns three details that both insurers will have for the same accident (vehicle number, incident date, police report reference) into a one-way keyed hash. A **Midnight smart contract** stores fingerprints and answers one question: *"Has another registered insurer already filed this accident?"* **Yes or no.** Nothing else leaves the insurer, and a zero-knowledge proof hides which insurer asked.

| Public (on the ledger) | Private (never leaves the insurer) |
|---|---|
| Claim fingerprints (hashes) | Customer name, NIC, phone, amounts, documents |
| Duplicate yes/no for each check | Raw vehicle number, date, police reference |
| Merkle root of registered insurer keys | **Which insurer filed which claim** |
| Admin key hash, counters (checks run, duplicates found) | Insurer secret keys, the shared pepper |

## 2. Key features

- **Private duplicate check**: insurer enters 3 fields → gets "New claim registered" or "Possible duplicate".
- **Smart normalization**: `cab-1234`, `CAB 1234` and `ＣＡＢ１２３４` all match; dates like `28/11/2026` and `2026-11-28` match.
- **Anonymous membership proof**: insurers prove they are registered via a Merkle-tree proof, so the chain never learns which insurer checked which claim.
- **"What the chain sees" panel**: shows side by side what the officer typed (private) and the only thing published (a fingerprint).
- **Consortium admin**: only the admin can register insurers; unregistered companies are rejected by the contract.
- **Claims inbox and activity log**: mock back-office with fictional claims and each insurer's private check history.
- **Self-check protection**: an insurer re-checking its own claim is told "You already checked this claim" instead of a false duplicate.
- **Public ledger view**: counters and fingerprints only. No names anywhere.

## 3. Target audience

- **Primary: motor insurers' claims officers and fraud teams** (Sri Lanka has 14 general insurers). They get a fast "check before you pay" step.
- **Consortium operator**: e.g. run with the Insurance Association of Sri Lanka, onboarding insurers and managing keys.
- **Regulator (IRCSL)**: market-wide visibility of duplicate attempts (counts only) without holding personal data.
- **Policyholders (indirectly)**: less fraud means lower premiums.

## 4. Technical overview

| Layer | Technology |
|---|---|
| Smart contract | **Compact** (Midnight), `contract/src/claimguard.compact`, compiler 0.36.0, language 0.28 |
| Contract runtime | `@midnight-ntwrk/compact-runtime` 0.21.0 |
| Shared logic | TypeScript: input normalization and validation (`api/`) |
| Front end | React 19 + TypeScript + Vite 7 (`ui/`) |
| Tests | Vitest (20 tests) + GitHub Actions CI |
| Planned network stack | Midnight.js 5, Lace wallet, local proof server, Midnight indexer, Preview network |

### How Midnight is integrated

```
Claims officer ──► UI normalizes fields + adds shared secret pepper
                    │
                    ▼  private inputs via WITNESSES (stay on the insurer's machine)
        ┌──────────────── ClaimGuard Compact contract ────────────────┐
        │ submitClaim():                                              │
        │  1. me   = publicKeyOf(secretKey())                         │
        │  2. path = insurerPath(me)       ── Merkle path, private    │
        │     assert insurers.checkRoot(disclose(root(path)))         │
        │  3. fp = disclose(fingerprintOf(claimData()))               │
        │  4. dup = claims.member(fp); if !dup insert fp              │
        │  5. return dup                                              │
        └─────────────────────────────────────────────────────────────┘
          Public: fingerprint, Merkle root, yes/no.  Nothing else.
```

- **Witnesses** (`contract/src/witnesses.ts`) supply the secret key, claim fields and Merkle path from the insurer's private state. They never appear on-chain.
- **`disclose()`**: Midnight's compiler refuses to publish anything derived from private data unless it is explicitly disclosed. We disclose exactly four values: admin key, registered insurer keys, the Merkle **root**, and the claim **fingerprint**.
- **`HistoricMerkleTree`** of insurer keys: membership is proven without revealing which leaf.
- **Pure circuits** `publicKeyOf` and `fingerprintOf` are reused by the UI, so the fingerprint shown in "What the chain sees" is computed by the contract's own code.

**Current integration level (honest):** the demo runs our **compiled Compact contract** in a local simulator inside the browser (`ui/src/chain/simulator.ts`), using Midnight's official `compact-runtime`. The circuits, assertions and ledger are the real ones; zero-knowledge proof generation and network submission are not performed. Deployment to Midnight's Preview network (Lace wallet, proof server, Midnight.js providers) is the next step, outlined in [docs/MIDNIGHT_WIRING.md](docs/MIDNIGHT_WIRING.md). The UI talks to one `ClaimGuardBackend` interface, so switching is a configuration change (`VITE_BACKEND=midnight`).

More: [docs/architecture.md](docs/architecture.md) · [docs/privacy-model.md](docs/privacy-model.md)

## 5. Viability and sustainability

- **Who pays:** insurers, because every duplicate caught is a payout avoided. Idea: per-check fee (e.g. Rs. 50) or annual subscription (Rs. 1.5–3 m per insurer). *These are assumptions, not market data.*
- **Why they'd adopt:** no customer data leaves the insurer (easier under the PDPA), no single operator to trust, and integration is one call with three fields.
- **Adoption path:** pilot with 2 insurers on test network → consortium with the Insurance Association of Sri Lanka → health and travel claims → other sectors (e.g. double-financing in leasing).
- **Running costs:** Midnight fees are paid in DUST, generated by holding NIGHT, so the consortium can budget fees without buying tokens per transaction. Plus hosting, support and contract audits.
- **Relationship to the IRCSL/CRIB repository:** complementary, a privacy-preserving matching layer rather than a competitor.
- **Maintenance:** Apache 2.0 open source, CI on every push, versioned fingerprint scheme (`claimguard:v1`) so the hashing can be upgraded.

Full model with labelled assumptions and risks: [docs/business-model.md](docs/business-model.md)

## 6. Setup instructions

### Requirements
- **Node.js 22.12 or newer** (check with `node --version`). Download from https://nodejs.org.
- npm (comes with Node) **or** Yarn 1.
- Nothing else for the demo: the compiled contract is committed to the repo.

### Install and run

```bash
git clone <this repository URL>
cd claimguard-lk

npm install        # or: yarn install
npm test           # runs all 20 tests, should end with "passed"
npm run dev        # starts the app
```

Open **http://localhost:5173**. Tested on Linux; macOS should behave the same. On Windows, use PowerShell or WSL.

### Optional configuration
The app runs with built-in demo defaults. To change them, copy `ui/.env.example` to `ui/.env`:

| Variable | Default | Meaning |
|---|---|---|
| `VITE_CLAIMGUARD_PEPPER` | `demo-pepper-change-me` | Secret shared by insurers (12–32 characters). Never commit a real one. |
| `VITE_BACKEND` | `simulator` | `simulator` (in-browser contract) or `midnight` (in progress) |
| `VITE_NETWORK_ID`, `VITE_CONTRACT_ADDRESS` | | For the Midnight network backend |

### Rebuilding the contract (developers only)
Only needed if you change `contract/src/claimguard.compact`. Install the Compact toolchain ([Midnight docs](https://docs.midnight.network/)), then `compact update 0.36.0` and `npm run compact`.

### Troubleshooting
| Problem | Fix |
|---|---|
| `npm install` fails with `edgesOut` | Make sure the `.npmrc` file from the repo is present, or use `yarn install` |
| Errors mentioning Node version / syntax | Upgrade to Node.js 22.12+ |
| Port 5173 in use | Vite picks the next port; use the URL it prints |
| App state looks odd | **Admin → Reset simulator** |

## 7. Testing the app (5 minutes)

All companies, people and claims are **fictional**.

1. Click **Set up demo** in the banner. It registers **Ceylon Shield** and **Island Mutual**. Lanka Secure stays unregistered.
2. Acting as **Ceylon Shield** → **Claims inbox** → claim `CS-24017` → **Check for duplicates**. Expected: ✅ **New claim registered**.
3. Switch **Acting as** to **Island Mutual** → claim `IM-8812` → **Check for duplicates**. It's the same accident typed differently (`cab-1234`, `28/11/2026`, `kdy 2026 0451`). Expected: ⚠️ **Possible duplicate**.
4. Look at **What the chain sees**: only a fingerprint and "some registered insurer".
5. **Public ledger** tab: 1 fingerprint, 2 checks, 1 duplicate. No names or vehicle numbers.
6. Switch to **Lanka Secure** → **Check a claim** → **Load demo claim** → **Check**. Expected: ❌ rejected, not registered.
7. Back as **Ceylon Shield**, check `CS-24017` again. Expected: "You already checked this claim" (no false duplicate).
8. Second example: Ceylon Shield `CS-24019` then Lanka Secure `LS-3301` after registering Lanka Secure in **Admin**.

Also try: invalid input (`CAB#1`, `31/02/2026`, a future date) shows field errors; reloading the page keeps the demo state; two tabs (one per insurer) stay in sync. **Admin → Reset simulator** starts over.

## 8. Automated tests

```bash
npm test
```

| Suite | Tests | What it proves |
|---|---|---|
| `contract/src/test/claimguard.test.ts` | 8 | New claim → false; same claim from another insurer → true; one field different → false; unregistered insurer rejected; non-admin can't register; different pepper → different fingerprint; only fingerprints stored on the ledger |
| `contract/src/test/edge.test.ts` | 3 | Double registration, late-joining insurer still detects earlier claims, admin isn't automatically an insurer |
| `api/src/test/normalize.test.ts` | 9 | Normalization (`cab 1234` = `CAB-1234`), date formats, invalid/future dates, non-English input, pepper rules |

These run the compiled contract through `compact-runtime` (no network). GitHub Actions recompiles the contract and runs them on every push (`.github/workflows/ci.yml`).

## 9. Limitations and next steps

- **Network deployment:** Midnight Preview deployment with Lace and the proof server is next ([plan](docs/MIDNIGHT_WIRING.md)).
- **Pepper security:** if the shared pepper leaks, someone could test guesses. A consortium would manage and rotate it.
- **Exact matching:** `WP KX-7781` and `KX-7781` (province letters missing) don't match yet.
- **No revocation:** removing an insurer needs a non-historic tree or epochs.
- **Next:** real-network pilot, pepper rotation, health and travel claims, optional Cardano audit anchor.

Details: [docs/privacy-model.md](docs/privacy-model.md)

## Repository layout

```
contract/   Compact contract, compiled output (managed/), witnesses, tests
api/        Normalization, validation and pepper handling (+ tests)
ui/         React + Vite app (simulator backend; Midnight backend skeleton)
docs/       Architecture, privacy model, business model, research, demo docs, screenshots
```

## License

Apache License 2.0. See [LICENSE](LICENSE). Test networks only; fictional demo data.