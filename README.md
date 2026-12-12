# ClaimGuard LK

**A shared duplicate-claim checker for Sri Lankan insurers, built on Midnight. Only a hash fingerprint goes on-chain; customer data and insurer identities stay private.**

UniHack 2026 (CoinCeylon) · Theme: Blockchain for Real-World Adoption · License: Apache 2.0

> Demo video: _add link here (P096)_

---

## Pitch

One accident, two claims, two insurers who can't compare notes. ClaimGuard lets every registered insurer ask one question, *"has another insurer already filed this accident?"*, and get back only **yes or no**. Insurers never share names, NIC numbers, amounts or documents with each other or with a central database, and the chain never learns which insurer filed which claim.

## Problem

- A driver can claim the same accident from two insurers. Each insurer keeps its own claims history, so cross-insurer duplicates slip through and honest customers pay through higher premiums.
- Sri Lanka's regulator agrees this is a real problem: in February 2026 the IRCSL and CRIB launched a Centralised Insurance Data Repository to help insurers spot multiple claims for the same incident across companies ([source](docs/research.md)).
- But pooling claims data in one place is a big privacy and trust ask, and the core of the Personal Data Protection Act No. 9 of 2022 comes into force on **1 January 2027**.

Full write-up: [docs/problem.md](docs/problem.md)

## How it works

```
Insurer staff (browser)
   │ enters vehicle no, incident date, police ref
   ▼
React dApp ── normalizes fields, adds secret pepper
   │
   ▼
Midnight.js ──► local proof server (ZK proof made on the insurer's machine)
   │
   ▼
ClaimGuard contract on Midnight
   • proves "I'm a registered insurer" via Merkle proof (no name revealed)
   • fingerprint = hash("claimguard:v1", hash(fields + pepper))
   • already in the set?  → "possible duplicate"
   • not in the set?      → add it, "new claim registered"
```

Architecture details: [docs/architecture.md](docs/architecture.md)

## Public vs private

| Public (on the ledger) | Private (never leaves the insurer) |
|---|---|
| Claim fingerprints (hashes) | Customer name, NIC, phone |
| Duplicate yes/no for each check | Vehicle number, date, police ref (raw) |
| Merkle root of registered insurer keys | Which insurer filed which claim |
| Admin key hash | Claim amounts, documents, photos |
| Counters: total checks, duplicates found | Insurer secret keys, the shared pepper |

Threat model and honest limitations: [docs/privacy-model.md](docs/privacy-model.md)

## Repository layout

```
contract/   Compact contract (src/claimguard.compact), witnesses, simulator tests
api/        Shared logic: normalizeClaimInput, pepper handling (+ tests)
ui/         React + Vite dApp (simulator backend works today; Midnight backend in progress)
docs/       Plan, status, architecture, privacy, business model, research, demo docs
```

## Setup

Prerequisites (pinned versions in [docs/VERSIONS.md](docs/VERSIONS.md)):

- Node.js 22.12+ and Yarn 1.x (`npm i -g yarn`)
- Compact toolchain 0.36.0 (`compact update 0.36.0`), language version 0.28
- Docker Desktop (for the proof server, only needed for the real network)
- Windows: do everything inside WSL

```bash
git clone https://github.com/<team>/claimguard-lk.git
cd claimguard-lk
yarn install

# compile the contract (generates contract/src/managed/, which is git-ignored)
yarn compact:fast      # quick: JS only, enough for tests and the simulator UI
# yarn compact         # full: also generates ZK proving keys (needed for the real network)

yarn test              # 5 api tests + 8 contract tests

cp ui/.env.example ui/.env
yarn dev               # open http://localhost:5173
```

### Real Midnight network (in progress)

```bash
docker run -p 6300:6300 midnightntwrk/proof-server:<tag from VERSIONS.md> midnight-proof-server -v
```

Then set `VITE_BACKEND=midnight` in `ui/.env` once [docs/MIDNIGHT_WIRING.md](docs/MIDNIGHT_WIRING.md) is complete.

### Environment variables (`ui/.env`)

| Name | Meaning |
|---|---|
| `VITE_CLAIMGUARD_PEPPER` | Secret shared by registered insurers. Use a fake value for the demo. Never commit a real one. |
| `VITE_BACKEND` | `simulator` (in-browser contract, no wallet) or `midnight` |
| `VITE_NETWORK_ID` | e.g. `preview` |
| `VITE_CONTRACT_ADDRESS` | Address of the deployed contract (midnight mode) |

## Demo steps

1. `yarn dev` and open the app.
2. **Admin** tab → register **Ceylon Shield** and **Island Mutual** (leave Lanka Secure unregistered).
3. Acting as **Ceylon Shield** → **Claims inbox** → `CS-24017` → *Check for duplicates* → green **New claim registered**.
4. Switch to **Island Mutual** → **Claims inbox** → `IM-8812` (the same accident, typed as `cab-1234`, `28/11/2026`, `kdy 2026 0451`) → *Check for duplicates* → amber **Possible duplicate**.
5. Point at **What the chain sees**: only a fingerprint, and "some registered insurer".
6. **Public ledger** tab: 1 fingerprint, 2 checks, 1 duplicate, a Merkle root. No names anywhere.
7. Switch to **Lanka Secure** → *Load demo claim* → *Check* → rejected: not registered.

All demo companies, people and claims are fictional.

## Business model (short)

Insurers pay, because every duplicate caught is a claim payout avoided. Pilot with two insurers, charge a per-check fee or annual subscription, then grow into a consortium run with the Insurance Association of Sri Lanka. Full model with labelled assumptions: [docs/business-model.md](docs/business-model.md)

## Limitations and next steps

- The Midnight network backend (wallet, providers, deploy) is being wired; the simulator runs the same compiled contract in the browser.
- Fingerprints are only as private as the pepper: if it leaks, an outsider can test guesses. Pepper rotation needs a consortium process.
- Insurer registration uses a historic Merkle tree, so revoking an insurer needs a contract upgrade or a non-historic tree.
- Exact-match only: a different police reference or a typo in the vehicle number defeats the match.
- Next: health and travel claims, fuzzy matching on more fields, an optional Cardano audit anchor.

## License

Apache License 2.0. See [LICENSE](LICENSE).

**Test networks only. Never commit seed phrases, private keys or a real pepper.**
