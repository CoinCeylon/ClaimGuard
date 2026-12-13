# AI context: ClaimGuard LK (P008)

**One line:** a shared duplicate-claim checker for insurers, where only a hash fingerprint is public and customer data stays private.

**Problem:** the same accident can be claimed from two insurers. Insurers can't compare claims because customer data is private.

**Solution:** insurers create a fingerprint (keyed hash) of key claim details. A Midnight smart contract stores fingerprints and answers only "possible duplicate: yes/no".

**Public:** claim fingerprints, duplicate yes/no, Merkle root of registered insurer keys, admin key hash, counters.
**Private:** names, NIC, documents, amounts, raw claim fields, the pepper, insurer secret keys, **which insurer filed which claim** (hidden via Merkle membership proof).

**Fingerprint:** `persistentHash(["claimguard:v1", persistentHash(ClaimData{vehicleNo, incidentDate, policeRef, pepper})])`, computed by the contract's pure circuit `fingerprintOf`. Fields are normalized first by `api/src/normalize.ts`.

**Current state (12 Dec 2026, v0.3.1):**
- `contract/src/claimguard.compact` compiles with compactc 0.36.0 / language 0.28. 11 contract tests + 9 api tests pass.
- Insurers are stored in `HistoricMerkleTree<10, Bytes<32>>`, not a `Set` (privacy improvement over the original plan). Admin key is a constructor argument.
- `ui/` works end to end with the in-browser simulator backend. `ui/src/chain/midnight.ts` is a skeleton: see `docs/MIDNIGHT_WIRING.md`.

**Stack:** Compact, Midnight.js 5.x, React + TypeScript + Vite, Lace, local proof server (Docker), Midnight indexer. Yarn 1 workspaces (`contract`, `api`, `ui`).

**Judging:** Viability 30%, Technical 25%, Pitch/Demo 25%, Innovation 20%.

**Rules for AI tools:** read `docs/VERSIONS.md` first; execute only the requested part from `docs/PLAN.md`; verify every Midnight/Compact API in https://docs.midnight.network/; never put secrets in code.
