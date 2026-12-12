# ClaimGuard LK: 100-Part Build Plan

```yaml
doc_type: build_plan
project: ClaimGuard LK
competition: UniHack 2026 (CoinCeylon)
theme: Blockchain for Real-World Adoption
chain: Midnight (core), Cardano (optional stretch)
plan_created: 2026-12-01
submission_deadline: 2026-12-14T12:00 (Sri Lanka time)
finale: 2026-12-17 (University of Kelaniya)
total_parts: 100
companion_doc: ClaimGuard-UniHack2026-Guide.md
```

---

## 0. How to use this plan

### 0.1 For team members

1. Open the **Index** (Section 3). Pick the next unchecked part whose **Depends** are all done and whose **Owner** matches you (or is `ALL`).
2. Do the part. Check **Done when** before you tick it.
3. Open a branch/PR named `P###-short-name`. Put the part ID in every commit message, for example `P034: add submitClaim circuit`.
4. Tick the box in `docs/STATUS.md` (a copy of the Index). Post in the team chat.
5. Never start a part whose dependencies are unfinished. Parts marked `PARALLEL` can start any time.

### 0.2 For AI tools (copy this prompt)

```
You are helping me build ClaimGuard LK for UniHack 2026.
First read docs/AI_CONTEXT.md and docs/VERSIONS.md.
Then execute ONLY part <P###> from docs/PLAN.md.
Rules:
- Do only the steps in that part. Do not jump ahead.
- Respect the "Depends on" list. If something is missing, tell me.
- Verify any Midnight/Compact/Midnight.js API against the official docs (https://docs.midnight.network/). Compact and Midnight.js change between versions. Never guess an API name.
- Never put seed phrases, private keys or secrets in code or commits.
- At the end, tell me whether every "Done when" item is satisfied and what to run to check.
```

### 0.3 Conventions

| Item | Rule |
|---|---|
| Part ID | `P001` to `P100`, stable. Never renumber. |
| Owner roles | `A` Contract lead, `B` Frontend/SDK lead, `C` Docs/pitch lead, `D` DevOps/QA, `ALL` every member |
| Fewer than 4 members | Merge roles: 2 people = (A+B) and (C+D). 3 people = A, B, (C+D). |
| Estimate | Rough time for one person: S = up to 30 min, M = 30 to 90 min, L = 90 min to 3 h |
| Status | `[ ]` todo, `[x]` done |
| Gates | `GATE` parts are decision points. Do not continue until the gate passes. |
| Test network only | Never use real funds. Never commit seed phrases. |

### 0.4 Reality check (read this)

There are **13 days** left (1 Dec to 14 Dec noon). The plan is tight on purpose.
- **Phase 6 (Cardano stretch) is optional.** Only do it if gate **P072** passes by 10 Dec.
- If you fall behind, use the **fallback** in Section 5.
- Aim to **submit on 13 Dec**, with 14 Dec as a safety buffer.

---

## 1. Project context (for humans and AI)

**One line:** a shared duplicate-claim checker for insurers, where only a hash fingerprint is public and customer data stays private.

**Problem:** the same accident can be claimed from two insurers. Insurers can't compare claims because customer data is private.

**Solution:** insurers create a fingerprint (hash) of key claim details. A Midnight smart contract stores fingerprints and answers only "possible duplicate: yes/no".

**Public:** claim fingerprint, duplicate yes/no, set of registered insurer key hashes.
**Private:** names, NIC, documents, amounts, which insurer filed which claim, raw claim fields.

**Fingerprint:** `hash("claimguard:v1" + vehicleNo + incidentDate + policeRef + pepper)`. The pepper is a secret shared among registered insurers.

**Stack:** Compact (contract), Midnight.js (SDK), React + TypeScript + Vite (UI), Lace wallet, local proof server (Docker), Midnight indexer. Optional: Mesh SDK for Cardano.

**Judging:** Viability 30%, Technical 25%, Pitch/Demo 25%, Innovation 20%.

**Deliverables:** public GitHub repo, Apache 2.0, basic documentation, 2 to 4 minute demo video. Explain who it is for, how it is sustained, and where privacy adds value.

---

## 2. Timeline overview

| Phase | Parts | Dates | Goal |
|---|---|---|---|
| 0. Team and repo | P001 to P008 | 1 to 2 Dec | Repo, roles, workflow |
| 1. Environment | P009 to P020 | 1 to 3 Dec | Everyone runs Hello World |
| 2. Learning | P021 to P026 | 2 to 3 Dec | Understand examples, pin versions |
| 3. Contract | P027 to P046 | 3 to 6 Dec | Tested contract |
| 4. dApp | P047 to P064 | 6 to 10 Dec | Working MVP, two insurers |
| 5. Demo polish | P065 to P072 | 10 to 11 Dec | Demo-ready, **feature freeze** |
| 6. Cardano stretch (optional) | P073 to P078 | 10 to 11 Dec | Hybrid bonus |
| 7. Docs and business | P079 to P088 | 3 to 11 Dec (parallel) | README, docs, business case |
| 8. Demo, pitch, submit | P089 to P100 | 11 to 17 Dec | Video, submission, finale |

Role `C` should start Phase 7 early, in parallel with Phases 1 to 4.

---

## 3. Index (copy this table to `docs/STATUS.md` and tick as you go)

| Done | ID | Title | Owner | Depends | Est |
|---|---|---|---|---|---|
| [ ] | P001 | Confirm roles and contacts | ALL | none | S |
| [ ] | P002 | Create GitHub repo with Apache 2.0 | D | P001 | S |
| [ ] | P003 | Add README skeleton and .gitignore | D | P002 | S |
| [ ] | P004 | Create folder structure | D | P002 | S |
| [ ] | P005 | Set Git workflow rules | D | P002 | S |
| [ ] | P006 | Set up team chat and daily sync | C | P001 | S |
| [ ] | P007 | Add plan and guide into docs | C | P004 | S |
| [ ] | P008 | Write AI context and status files | C | P007 | S |
| [ ] | P009 | Install Node.js 22.12+ | ALL | none | S |
| [ ] | P010 | Install and configure Git | ALL | none | S |
| [ ] | P011 | Install Docker Desktop | ALL | none | M |
| [ ] | P012 | Windows only: set up WSL | ALL | P011 | M |
| [ ] | P013 | Install VS Code and Compact extension | ALL | none | S |
| [ ] | P014 | Install Compact compiler and pin toolchain | ALL | P009 | M |
| [ ] | P015 | Start the local proof server | ALL | P011 | S |
| [ ] | P016 | Install Lace and create TEST wallet | ALL | none | S |
| [ ] | P017 | Point Lace to the local proof server | ALL | P015, P016 | S |
| [ ] | P018 | Get tNIGHT from the faucet | ALL | P016 | S |
| [ ] | P019 | Register for DUST generation | ALL | P018 | S |
| [ ] | P020 | Run the Hello World example | ALL | P014, P015, P017, P019 | M |
| [ ] | P021 | Learn Compact core concepts | A | P013 | M |
| [ ] | P022 | Practice in the browser Compact IDE | A | P021 | M |
| [ ] | P023 | Read the bboard contract | A | P020 | M |
| [ ] | P024 | Read the bboard api package | B | P020 | M |
| [ ] | P025 | Read the bboard UI and wallet connect | B | P020 | M |
| [ ] | P026 | GATE: choose network and pin versions | D | P020 | M |
| [ ] | P027 | Scaffold contract package | A | P004, P026 | M |
| [ ] | P028 | Write minimal compiling contract | A | P027 | M |
| [ ] | P029 | Add ClaimData struct | A | P028 | S |
| [ ] | P030 | Add claimData witness | A | P029 | S |
| [ ] | P031 | Add secretKey witness and publicKeyOf | A | P028 | M |
| [ ] | P032 | Add admin setup | A | P031 | M |
| [ ] | P033 | Add registerInsurer circuit | A | P032 | M |
| [ ] | P034 | Add submitClaim circuit | A | P030, P031 | L |
| [ ] | P035 | Add insurer authorization check | A | P033, P034 | M |
| [ ] | P036 | Fix disclose() errors | A | P035 | M |
| [ ] | P037 | Compile cleanly and commit | A | P036 | M |
| [ ] | P038 | Set up contract test harness | D | P037 | M |
| [ ] | P039 | Test: new claim returns false | D | P038 | S |
| [ ] | P040 | Test: duplicate returns true | D | P039 | S |
| [ ] | P041 | Test: different claim returns false | D | P039 | S |
| [ ] | P042 | Test: unregistered insurer rejected | D | P039 | S |
| [ ] | P043 | Test: non-admin cannot register | D | P039 | S |
| [ ] | P044 | Write normalizeClaimInput helper and tests | B | P004 | M |
| [ ] | P045 | Pepper handling via env var | A | P037 | S |
| [ ] | P046 | Privacy review and tag v0.1-contract | A | P040, P041, P042, P043, P045 | M |
| [ ] | P047 | Scaffold React UI | B | P004, P026 | M |
| [ ] | P048 | Install pinned Midnight.js packages | B | P047 | M |
| [ ] | P049 | Wallet connect button | B | P048, P025 | M |
| [ ] | P050 | Show wallet and network status | B | P049 | S |
| [ ] | P051 | Set up providers | B | P048, P024 | L |
| [ ] | P052 | Configure private state storage | B | P051 | M |
| [ ] | P053 | Write deploy script | B | P037, P051 | L |
| [ ] | P054 | Deploy contract and record address | B | P053 | M |
| [ ] | P055 | Join contract from the UI | B | P054 | M |
| [ ] | P056 | Admin page: register insurer | B | P055, P033 | M |
| [ ] | P057 | Claim form UI | B | P047, P044 | M |
| [ ] | P058 | Wire form to witness data | B | P057, P055 | M |
| [ ] | P059 | Call submitClaim from the UI | B | P058, P056 | L |
| [ ] | P060 | Proof progress spinner | B | P059 | S |
| [ ] | P061 | Result card | B | P059 | M |
| [ ] | P062 | Error handling | B | P059 | M |
| [ ] | P063 | "What the chain sees" panel | B | P061 | M |
| [ ] | P064 | Two-insurer end-to-end test, tag v0.2-mvp | ALL | P060, P061, P062, P063 | L |
| [ ] | P065 | Load demo claim button | B | P064 | S |
| [ ] | P066 | Insurer A and B switcher | B | P064 | M |
| [ ] | P067 | Mock back-office claims list | B | P064 | M |
| [ ] | P068 | Link claims list to submit form | B | P067 | S |
| [ ] | P069 | Styling and branding pass | B | P064 | M |
| [ ] | P070 | Loading and empty states | B | P064 | S |
| [ ] | P071 | Demo wallet pre-funding checklist | D | P064 | S |
| [ ] | P072 | GATE: MVP freeze and stretch decision | ALL | P065 to P071 | S |
| [ ] | P073 | Decide the Cardano stretch feature | ALL | P072 | S |
| [ ] | P074 | Cardano wallet connect with Mesh SDK | B | P073 | L |
| [ ] | P075 | Get Cardano testnet ADA | B | P074 | S |
| [ ] | P076 | Choose Cardano data API | B | P073 | S |
| [ ] | P077 | Implement smallest hybrid feature | B | P075, P076 | L |
| [ ] | P078 | Test and document or cut the stretch | ALL | P077 | M |
| [ ] | P079 | Write problem and users one-pager | C | none | M |
| [ ] | P080 | Research three credible facts with sources | C | none | L |
| [ ] | P081 | Write business model and assumptions | C | P079, P080 | L |
| [ ] | P082 | Write architecture doc | C | P037 | M |
| [ ] | P083 | Write privacy model doc | C | P046 | M |
| [ ] | P084 | Write README setup and run section | D | P064 | M |
| [ ] | P085 | Write README demo steps | C | P064 | S |
| [ ] | P086 | Code cleanup and comments | ALL | P072 | M |
| [ ] | P087 | Verify license and repo hygiene | D | P072 | S |
| [ ] | P088 | Peer review of all docs | ALL | P081, P083, P084, P085 | M |
| [ ] | P089 | Write the demo script | C | P072 | M |
| [ ] | P090 | Outline the pitch deck | C | P081 | S |
| [ ] | P091 | Build the slides | C | P090 | L |
| [ ] | P092 | Rehearse the demo twice | ALL | P089, P072 | M |
| [ ] | P093 | Fresh-clone test on a clean machine | D | P084, P087 | M |
| [ ] | P094 | Dry run: proof server, wallets, funds | D | P071, P092 | M |
| [ ] | P095 | Record the demo video | C | P094 | L |
| [ ] | P096 | Edit to 2 to 4 minutes and upload | C | P095 | M |
| [ ] | P097 | Final repo check | D | P093, P088 | S |
| [ ] | P098 | Submit the project | ALL | P096, P097 | S |
| [ ] | P099 | Pitch and Q&A practice | ALL | P091, P098 | L |
| [ ] | P100 | Finale day checklist | ALL | P099 | S |

---

## 4. Part details

Each part uses the same fields: **Owner**, **Depends**, **Est**, **Do**, **Done when**.

---

### PHASE 0: Team and repo

### P001: Confirm roles and contacts
- **Owner:** ALL | **Depends:** none | **Est:** S
- **Do:** Assign roles A, B, C, D (merge roles if fewer than 4 members). Share phone/WhatsApp contacts. Agree on work hours until 14 Dec.
- **Done when:** a roles table exists in the team chat and everyone confirmed.

### P002: Create GitHub repo with Apache 2.0
- **Owner:** D | **Depends:** P001 | **Est:** S
- **Do:** Create a **public** repo named `claimguard-lk` using the GitHub access from the organizers. Choose the Apache License 2.0 when creating it. Add all members as collaborators.
- **Done when:** repo is public, has a LICENSE file (Apache 2.0), and every member can push.

### P003: Add README skeleton and .gitignore
- **Owner:** D | **Depends:** P002 | **Est:** S
- **Do:** Add a README with these empty headings: Pitch, Problem, How it works, Public vs private, Setup, Demo steps, Business model, Limitations. Add a `.gitignore` that includes `node_modules`, `.env`, `.env.*`, `managed/` build output, key files, `*.seed`.
- **Done when:** README and .gitignore are on `main`. A test `.env` file is not tracked.

### P004: Create folder structure
- **Owner:** D | **Depends:** P002 | **Est:** S
- **Do:** Create `contract/`, `api/`, `ui/`, `docs/`. Add an empty `README.md` in each.
- **Done when:** the structure is on `main`.

### P005: Set Git workflow rules
- **Owner:** D | **Depends:** P002 | **Est:** S
- **Do:** Write rules in `docs/WORKFLOW.md`: no direct pushes to `main`, one branch per part named `P###-name`, part ID in commits, one reviewer per PR, merge only when "Done when" is met.
- **Done when:** `docs/WORKFLOW.md` is merged and everyone has read it.

### P006: Set up team chat and daily sync
- **Owner:** C | **Depends:** P001 | **Est:** S
- **Do:** Create a group chat. Schedule a 10-minute daily check-in. Agree on a format: "Done yesterday / Doing today / Blocked".
- **Done when:** the chat exists and the sync time is agreed.

### P007: Add plan and guide into docs
- **Owner:** C | **Depends:** P004 | **Est:** S
- **Do:** Copy this file to `docs/PLAN.md` and `ClaimGuard-UniHack2026-Guide.md` to `docs/GUIDE.md`.
- **Done when:** both files are on `main`.

### P008: Write AI context and status files
- **Owner:** C | **Depends:** P007 | **Est:** S
- **Do:** Create `docs/AI_CONTEXT.md` by copying Section 1 of this plan. Create `docs/STATUS.md` by copying the Index (Section 3).
- **Done when:** both files exist. Members know to tick `STATUS.md`.

---

### PHASE 1: Environment (every member does P009 to P020)

### P009: Install Node.js 22.12+
- **Owner:** ALL | **Depends:** none | **Est:** S
- **Do:** Install Node.js 22.12 or later. Run `node --version`.
- **Done when:** the version printed is 22.12 or higher.

### P010: Install and configure Git
- **Owner:** ALL | **Depends:** none | **Est:** S
- **Do:** Install Git. Set `git config --global user.name` and `user.email`. Confirm you can clone the team repo.
- **Done when:** `git clone` of the team repo works.

### P011: Install Docker Desktop
- **Owner:** ALL | **Depends:** none | **Est:** M
- **Do:** Install Docker Desktop and start it. Run `docker --version` and `docker run hello-world`.
- **Done when:** `hello-world` runs successfully.

### P012: Windows only: set up WSL
- **Owner:** ALL (Windows users) | **Depends:** P011 | **Est:** M
- **Do:** Follow the "Windows Compact setup" page in the Midnight docs: install WSL, enable Docker Desktop's WSL integration, and do the remaining setup steps inside WSL.
- **Done when:** you can run `node --version` and `docker --version` inside the WSL terminal. Skip this part on macOS/Linux.

### P013: Install VS Code and Compact extension
- **Owner:** ALL | **Depends:** none | **Est:** S
- **Do:** Install VS Code. Install the Compact language extension (search "Compact" in Extensions).
- **Done when:** opening a `.compact` file shows syntax highlighting.

### P014: Install Compact compiler and pin toolchain
- **Owner:** ALL | **Depends:** P009 | **Est:** M
- **Do:** Follow the official installation page to install the Compact tool. Then run `compact update 0.36.0` (or the version chosen in P026) and `compact --version`.
- **Done when:** the compiler version prints and matches the team's pinned version.

### P015: Start the local proof server
- **Owner:** ALL | **Depends:** P011 | **Est:** S
- **Do:** Run the proof server Docker image for your pinned version (see `docs/GUIDE.md` Part 6 and the official docs for the exact command and tag). Keep the terminal open.
- **Done when:** logs show the server running and `http://localhost:6300` is reachable.

### P016: Install Lace and create TEST wallet
- **Owner:** ALL | **Depends:** none | **Est:** S
- **Do:** Install the Lace browser extension. Create a **new test-only wallet**. Write the seed phrase on paper. Never type it into code, chat or GitHub.
- **Done when:** the wallet opens and shows a Midnight address.

### P017: Point Lace to the local proof server
- **Owner:** ALL | **Depends:** P015, P016 | **Est:** S
- **Do:** In Lace open Settings, Midnight, and choose the local proof server at `http://localhost:6300`.
- **Done when:** the setting is saved and the proof server is running.

### P018: Get tNIGHT from the faucet
- **Owner:** ALL | **Depends:** P016 | **Est:** S
- **Do:** Follow the "Test tokens" / "Fund a wallet" page in the Midnight docs for the network chosen in P026 (use the local network or Preview until the gate is decided). Request tNIGHT for your address.
- **Done when:** the wallet shows a tNIGHT balance.

### P019: Register for DUST generation
- **Owner:** ALL | **Depends:** P018 | **Est:** S
- **Do:** Follow the docs to register your tNIGHT for DUST generation. DUST pays transaction fees.
- **Done when:** the wallet shows a DUST balance (it can take a while to accumulate).

### P020: Run the Hello World example
- **Owner:** ALL | **Depends:** P014, P015, P017, P019 | **Est:** M
- **Do:** Clone `https://github.com/midnightntwrk/example-hello-world`, run `yarn install`, then follow its README to compile and deploy the contract.
- **Done when:** the contract deploys and the stored message can be read back. **Every member must reach this point.**

---

### PHASE 2: Learning

### P021: Learn Compact core concepts
- **Owner:** A | **Depends:** P013 | **Est:** M
- **Do:** Read the Compact language docs on: `ledger`, `circuit`, `witness`, `export`, `disclose()`, `Set`, `Counter`, `Bytes<N>`, `persistentHash`. Write 10 lines of notes in `docs/notes-compact.md`.
- **Done when:** the notes file exists and A can explain what a witness does.

### P022: Practice in the browser Compact IDE
- **Owner:** A | **Depends:** P021 | **Est:** M
- **Do:** Open https://midnight.expert/ and compile three small contracts: a counter, a contract that stores a message with `disclose()`, and one using a `Set`.
- **Done when:** all three compile.

### P023: Read the bboard contract
- **Owner:** A | **Depends:** P020 | **Est:** M
- **Do:** Read the contract in the official bboard example. Note how it handles a secret key, public key derivation and authorization.
- **Done when:** A has added 5 bullet notes to `docs/notes-compact.md`.

### P024: Read the bboard api package
- **Owner:** B | **Depends:** P020 | **Est:** M
- **Do:** Read the `api` package. Note how providers are created, how the contract is deployed and joined, and how private state is stored.
- **Done when:** B has written a short notes file `docs/notes-sdk.md`.

### P025: Read the bboard UI and wallet connect
- **Owner:** B | **Depends:** P020 | **Est:** M
- **Do:** Read the UI code. Note how the wallet connects and how results are displayed.
- **Done when:** notes are added to `docs/notes-sdk.md`.

### P026: GATE: choose network and pin versions
- **Owner:** D | **Depends:** P020 | **Est:** M
- **Do:** Read the Midnight "Networks and environments" page and compatibility matrix. Choose the network for development (local) and for the demo (Preview or Preprod). Write `docs/VERSIONS.md` with: network, Node, Compact toolchain, language version, Midnight.js, proof server image tag, wallet SDK.
- **Done when:** `docs/VERSIONS.md` is merged and every member's setup matches it.

---

### PHASE 3: Contract

### P027: Scaffold contract package
- **Owner:** A | **Depends:** P004, P026 | **Est:** M
- **Do:** In `contract/`, create `package.json`, a `src/` folder and a compile script, copying the layout from the bboard example. Pin versions from `docs/VERSIONS.md`.
- **Done when:** `npm install` works inside `contract/`.

### P028: Write minimal compiling contract
- **Owner:** A | **Depends:** P027 | **Est:** M
- **Do:** Create `contract/src/claimguard.compact` with the `pragma language_version` line from `docs/VERSIONS.md`, `import CompactStandardLibrary;` and `export ledger claims: Set<Bytes<32>>;`.
- **Done when:** the contract compiles.

### P029: Add ClaimData struct
- **Owner:** A | **Depends:** P028 | **Est:** S
- **Do:** Add `struct ClaimData` with `vehicleNo`, `incidentDate`, `policeRef`, `pepper` (see `docs/GUIDE.md` Part 7.4 for the starting sketch).
- **Done when:** the contract still compiles.

### P030: Add claimData witness
- **Owner:** A | **Depends:** P029 | **Est:** S
- **Do:** Declare `witness claimData(): ClaimData;`. Add the matching witness implementation stub on the TypeScript side when the compiler asks for it.
- **Done when:** compile succeeds.

### P031: Add secretKey witness and publicKeyOf
- **Owner:** A | **Depends:** P028 | **Est:** M
- **Do:** Add `witness secretKey(): Bytes<32>;` and a `publicKeyOf` helper circuit that hashes a domain tag plus the secret key (follow the pattern in the bboard example).
- **Done when:** compile succeeds.

### P032: Add admin setup
- **Owner:** A | **Depends:** P031 | **Est:** M
- **Do:** Add `export ledger admin: Bytes<32>;` and set it at deployment. If the constructor cannot call a witness in your version, use an `initAdmin` circuit instead.
- **Done when:** compile succeeds and the admin key hash is stored.

### P033: Add registerInsurer circuit
- **Owner:** A | **Depends:** P032 | **Est:** M
- **Do:** Add `export ledger insurers: Set<Bytes<32>>;` and `registerInsurer(insurerKey)`, which asserts the caller is admin then inserts the key.
- **Done when:** compile succeeds.

### P034: Add submitClaim circuit
- **Owner:** A | **Depends:** P030, P031 | **Est:** L
- **Do:** Add `submitClaim()`: hash `claimData()` into a fingerprint, check `claims.member(fingerprint)`, insert if new, return the duplicate flag.
- **Done when:** compile succeeds.

### P035: Add insurer authorization check
- **Owner:** A | **Depends:** P033, P034 | **Est:** M
- **Do:** At the start of `submitClaim`, assert the caller's public key hash is in `insurers`.
- **Done when:** compile succeeds.

### P036: Fix disclose() errors
- **Owner:** A | **Depends:** P035 | **Est:** M
- **Do:** Read each compiler message about disclosure. Add `disclose()` only where you **intentionally** make a value public: the fingerprint, the duplicate flag, the insurer key hash. Never disclose raw `claimData` fields.
- **Done when:** the contract compiles and the only disclosed values are the intended ones.

### P037: Compile cleanly and commit
- **Owner:** A | **Depends:** P036 | **Est:** M
- **Do:** Compile with the pinned toolchain. Commit the `.compact` source and config. Do not commit generated output if `.gitignore` excludes it.
- **Done when:** a PR to `main` is merged, and teammates can compile it with one command.

### P038: Set up contract test harness
- **Owner:** D | **Depends:** P037 | **Est:** M
- **Do:** Add Vitest and a simulator-based test setup, copying the pattern from the official examples.
- **Done when:** one trivial test passes with `npm test`.

### P039: Test: new claim returns false
- **Owner:** D | **Depends:** P038 | **Est:** S
- **Do:** Register an insurer, then submit a fresh claim. Assert the result is `false` (not a duplicate).
- **Done when:** the test passes.

### P040: Test: duplicate returns true
- **Owner:** D | **Depends:** P039 | **Est:** S
- **Do:** Submit the same claim data twice. Assert the second result is `true`.
- **Done when:** the test passes.

### P041: Test: different claim returns false
- **Owner:** D | **Depends:** P039 | **Est:** S
- **Do:** Submit two claims that differ in one field. Assert both return `false`.
- **Done when:** the test passes.

### P042: Test: unregistered insurer rejected
- **Owner:** D | **Depends:** P039 | **Est:** S
- **Do:** Call `submitClaim` with a key that was never registered. Assert it fails.
- **Done when:** the test passes.

### P043: Test: non-admin cannot register
- **Owner:** D | **Depends:** P039 | **Est:** S
- **Do:** Call `registerInsurer` with a non-admin key. Assert it fails.
- **Done when:** the test passes.

### P044: Write normalizeClaimInput helper and tests
- **Owner:** B | **Depends:** P004 | **Est:** M
- **Do:** In `api/`, write a function that uppercases, trims and removes spaces and dashes from vehicle number and police reference, and formats the date as a fixed string. Add tests: `"cab 1234"`, `"CAB-1234"` and `"CAB1234"` all give the same output.
- **Done when:** tests pass.

### P045: Pepper handling via env var
- **Owner:** A | **Depends:** P037 | **Est:** S
- **Do:** Read the pepper from an environment variable (for example `CLAIMGUARD_PEPPER`). Add `.env.example` with a fake value. Never commit a real `.env`.
- **Done when:** the pepper is read from env, and `.env` is ignored by Git.

### P046: Privacy review and tag v0.1-contract
- **Owner:** A | **Depends:** P040, P041, P042, P043, P045 | **Est:** M
- **Do:** Re-read the contract. Confirm that the only public data is fingerprints, the duplicate flag and key hashes. List any leak risks in `docs/privacy-model.md` (draft). Tag `v0.1-contract`.
- **Done when:** the tag exists and the draft privacy notes are committed.

---

### PHASE 4: dApp

### P047: Scaffold React UI
- **Owner:** B | **Depends:** P004, P026 | **Est:** M
- **Do:** Create a Vite React TypeScript app in `ui/`. Set `"type": "module"` (Midnight.js 5 is ESM only).
- **Done when:** `npm run dev` shows the starter page.

### P048: Install pinned Midnight.js packages
- **Owner:** B | **Depends:** P047 | **Est:** M
- **Do:** Install the Midnight.js packages used by the bboard example, with **all `midnight-js-*` packages on the same version**, matching `docs/VERSIONS.md`.
- **Done when:** the app builds with the packages imported.

### P049: Wallet connect button
- **Owner:** B | **Depends:** P048, P025 | **Est:** M
- **Do:** Add a "Connect Lace" button using the DApp connector pattern from the bboard UI.
- **Done when:** clicking the button connects the wallet.

### P050: Show wallet and network status
- **Owner:** B | **Depends:** P049 | **Est:** S
- **Do:** Show a short address, connected network and a "proof server reachable" indicator.
- **Done when:** the status bar shows real values.

### P051: Set up providers
- **Owner:** B | **Depends:** P048, P024 | **Est:** L
- **Do:** Create the providers Midnight.js needs (wallet, proof, indexer/public data, private state, zk config) by copying the setup from the bboard `api` package. Include the network ID and transaction TTL config required by Midnight.js 5.
- **Done when:** providers initialize without errors.

### P052: Configure private state storage
- **Owner:** B | **Depends:** P051 | **Est:** M
- **Do:** Configure local private state storage so the insurer's secret key and local data stay on the device.
- **Done when:** private state persists across page reloads.

### P053: Write deploy script
- **Owner:** B | **Depends:** P037, P051 | **Est:** L
- **Do:** Write a script that deploys the compiled contract and prints the contract address (pattern from the examples).
- **Done when:** the script runs against the local network.

### P054: Deploy contract and record address
- **Owner:** B | **Depends:** P053 | **Est:** M
- **Do:** Deploy to the chosen demo network. Save the address in `ui/.env` (not committed) and in `docs/DEPLOYMENTS.md` (public test address only).
- **Done when:** the address is recorded and the contract state can be read.

### P055: Join contract from the UI
- **Owner:** B | **Depends:** P054 | **Est:** M
- **Do:** Let the UI "join" an existing contract by address.
- **Done when:** the UI shows contract connected and the state loads.

### P056: Admin page: register insurer
- **Owner:** B | **Depends:** P055, P033 | **Est:** M
- **Do:** Add an admin screen where the admin enters an insurer's key hash and registers it.
- **Done when:** a registered insurer appears in the on-chain set.

### P057: Claim form UI
- **Owner:** B | **Depends:** P047, P044 | **Est:** M
- **Do:** Build the form: vehicle number, incident date, police report reference, with validation messages.
- **Done when:** the form validates and shows normalized values.

### P058: Wire form to witness data
- **Owner:** B | **Depends:** P057, P055 | **Est:** M
- **Do:** Pass the normalized form values and pepper to the `claimData` witness in the private state.
- **Done when:** the witness returns the form values during a call.

### P059: Call submitClaim from the UI
- **Owner:** B | **Depends:** P058, P056 | **Est:** L
- **Do:** Call the `submitClaim` circuit through the SDK, wait for the proof and transaction, and read the returned flag.
- **Done when:** a first claim returns "not duplicate" on the chosen network.

### P060: Proof progress spinner
- **Owner:** B | **Depends:** P059 | **Est:** S
- **Do:** Show a "Generating privacy proof..." state while the proof server works.
- **Done when:** the spinner appears during a call and disappears afterwards.

### P061: Result card
- **Owner:** B | **Depends:** P059 | **Est:** M
- **Do:** Green card: "New claim registered". Amber card: "Possible duplicate. Contact the other insurer."
- **Done when:** both cards appear correctly for the right cases.

### P062: Error handling
- **Owner:** B | **Depends:** P059 | **Est:** M
- **Do:** Show friendly messages for: wallet rejected, insufficient DUST, proof server not running, insurer not registered, network error.
- **Done when:** each error case is triggered once and shows a clear message.

### P063: "What the chain sees" panel
- **Owner:** B | **Depends:** P061 | **Est:** M
- **Do:** Next to the form, show side by side: "You entered" (raw values) and "The chain sees" (fingerprint only).
- **Done when:** the panel updates after each submission.

### P064: Two-insurer end-to-end test, tag v0.2-mvp
- **Owner:** ALL | **Depends:** P060, P061, P062, P063 | **Est:** L
- **Do:** Register two insurers. Insurer A files a claim. Insurer B files the same accident. B must see "Possible duplicate". Tag `v0.2-mvp`.
- **Done when:** the full flow works twice in a row and the tag is pushed.

---

### PHASE 5: Demo polish

### P065: Load demo claim button
- **Owner:** B | **Depends:** P064 | **Est:** S
- **Do:** Add a button that fills the form with a fictional demo claim.
- **Done when:** one click fills all fields.

### P066: Insurer A and B switcher
- **Owner:** B | **Depends:** P064 | **Est:** M
- **Do:** Make it obvious which insurer you are acting as (for example "Ceylon Shield" and "Island Mutual", fictional). Use two browser profiles or two wallets.
- **Done when:** the UI shows the current insurer's name clearly.

### P067: Mock back-office claims list
- **Owner:** B | **Depends:** P064 | **Est:** M
- **Do:** Add a list of fake claims from a local JSON file to make the demo feel real.
- **Done when:** the list renders with at least 5 fake claims.

### P068: Link claims list to submit form
- **Owner:** B | **Depends:** P067 | **Est:** S
- **Do:** Add a "Check for duplicates" button on each claim row that pre-fills the form.
- **Done when:** clicking a row opens the form pre-filled.

### P069: Styling and branding pass
- **Owner:** B | **Depends:** P064 | **Est:** M
- **Do:** Add a name, simple logo, consistent colors and readable fonts.
- **Done when:** the UI looks clean at 1080p.

### P070: Loading and empty states
- **Owner:** B | **Depends:** P064 | **Est:** S
- **Do:** Add loading indicators and "nothing here yet" messages.
- **Done when:** no screen looks blank or broken.

### P071: Demo wallet pre-funding checklist
- **Owner:** D | **Depends:** P064 | **Est:** S
- **Do:** Write `docs/DEMO_CHECKLIST.md`: how to fund both demo wallets, confirm DUST, start the proof server, deploy fresh contract or reuse the existing one.
- **Done when:** a teammate can follow it and be demo-ready.

### P072: GATE: MVP freeze and stretch decision
- **Owner:** ALL | **Depends:** P065 to P071 | **Est:** S
- **Do:** Review the demo together. If it works end to end and it's 10 Dec or earlier, you may start Phase 6. Otherwise **skip Phase 6** and use the time for polish and docs. Freeze features.
- **Done when:** the team has made and written down the decision.

---

### PHASE 6: Cardano stretch (OPTIONAL: only if P072 allows)

### P073: Decide the Cardano stretch feature
- **Owner:** ALL | **Depends:** P072 | **Est:** S
- **Do:** Choose ONE smallest option: (a) pay the per-check fee in test ADA, or (b) anchor a periodic hash of the claims list on Cardano as an audit record. Pick the one that adds a real story.
- **Done when:** one option is chosen in writing.

### P074: Cardano wallet connect with Mesh SDK
- **Owner:** B | **Depends:** P073 | **Est:** L
- **Do:** Add the Mesh SDK and connect a Cardano wallet (Lace or Eternl) in the UI. Follow the Mesh docs.
- **Done when:** the Cardano wallet connects.

### P075: Get Cardano testnet ADA
- **Owner:** B | **Depends:** P074 | **Est:** S
- **Do:** Use the official Cardano testnet faucet to get test ADA.
- **Done when:** the test wallet shows a balance.

### P076: Choose Cardano data API
- **Owner:** B | **Depends:** P073 | **Est:** S
- **Do:** Pick Blockfrost, Koios or Demeter (Demeter has a free tier for hackathon teams). Get an API key and keep it in `.env`.
- **Done when:** one test API call works.

### P077: Implement smallest hybrid feature
- **Owner:** B | **Depends:** P075, P076 | **Est:** L
- **Do:** Implement only the option chosen in P073, as simply as possible.
- **Done when:** one transaction succeeds on the Cardano test network.

### P078: Test and document or cut the stretch
- **Owner:** ALL | **Depends:** P077 | **Est:** M
- **Do:** Test it with the demo flow. If it works, document it. If it is flaky, **remove it** from the demo and mention it as "future work".
- **Done when:** the feature is either stable and documented, or cleanly removed.

---

### PHASE 7: Docs and business (role C leads; start early, in parallel)

### P079: Write problem and users one-pager
- **Owner:** C | **Depends:** none | **Est:** M
- **Do:** Write `docs/problem.md`: the problem, who suffers, who the user is, current workarounds.
- **Done when:** one page, plain language, reviewed by one teammate.

### P080: Research three credible facts with sources
- **Owner:** C | **Depends:** none | **Est:** L
- **Do:** Find at least three credible facts about insurance fraud or the insurance industry in Sri Lanka (for example, from the industry regulator or association, news, or reports). Record each with a source link in `docs/research.md`.
- **Done when:** three facts with working source links are written down. Do not invent statistics.

### P081: Write business model and assumptions
- **Owner:** C | **Depends:** P079, P080 | **Est:** L
- **Do:** Write `docs/business-model.md`: who pays, pricing idea, adoption path (pilot with one or two insurers), costs, risks. Label every number as an **assumption** unless it has a source.
- **Done when:** the doc answers: who pays, why they adopt, how it is sustained.

### P082: Write architecture doc
- **Owner:** C | **Depends:** P037 | **Est:** M
- **Do:** Write `docs/architecture.md` with the flow diagram, components and data flow.
- **Done when:** a new reader can understand the system in 5 minutes.

### P083: Write privacy model doc
- **Owner:** C | **Depends:** P046 | **Est:** M
- **Do:** Finalize `docs/privacy-model.md`: what is public, what is private, and honest limitations (guessable fingerprints without a pepper, shared pepper management, a "duplicate" result reveals only that another insurer filed a similar claim).
- **Done when:** the doc has a public/private table and a limitations section.

### P084: Write README setup and run section
- **Owner:** D | **Depends:** P064 | **Est:** M
- **Do:** Write copy-paste setup instructions: prerequisites, install, compile, start proof server, run UI, environment variables.
- **Done when:** the commands are exact and tested.

### P085: Write README demo steps
- **Owner:** C | **Depends:** P064 | **Est:** S
- **Do:** Write the step-by-step demo flow in the README (register insurers, file claim as A, file same claim as B).
- **Done when:** a stranger can reproduce the demo from the README.

### P086: Code cleanup and comments
- **Owner:** ALL | **Depends:** P072 | **Est:** M
- **Do:** Remove dead code and debug logs, add short comments on the contract and key functions, make sure no secrets exist.
- **Done when:** the repo has no unused files or committed secrets.

### P087: Verify license and repo hygiene
- **Owner:** D | **Depends:** P072 | **Est:** S
- **Do:** Confirm the LICENSE is Apache 2.0, the repo is public, `.gitignore` works, and no `.env` or seed phrase appears in the Git history.
- **Done when:** a history search finds no secrets.

### P088: Peer review of all docs
- **Owner:** ALL | **Depends:** P081, P083, P084, P085 | **Est:** M
- **Do:** Each document is read by someone who did not write it. Fix typos, unclear sentences and missing steps.
- **Done when:** every doc has a reviewer's tick in `STATUS.md`.

---

### PHASE 8: Demo, pitch and submission

### P089: Write the demo script
- **Owner:** C | **Depends:** P072 | **Est:** M
- **Do:** Write the 2 to 4 minute script: problem (30s), idea (30s), live demo (75s), why Midnight (35s), business (40s). See `docs/GUIDE.md` Part 13.
- **Done when:** the script exists with timings and who speaks.

### P090: Outline the pitch deck
- **Owner:** C | **Depends:** P081 | **Est:** S
- **Do:** Outline 5 to 6 slides: Problem, Solution, How it works (diagram), Why Midnight, Business model, Next steps.
- **Done when:** the outline is written.

### P091: Build the slides
- **Owner:** C | **Depends:** P090 | **Est:** L
- **Do:** Build the deck: big text, one idea per slide, the architecture diagram, the public/private table.
- **Done when:** the deck is complete and exported as PDF as a backup.

### P092: Rehearse the demo twice
- **Owner:** ALL | **Depends:** P089, P072 | **Est:** M
- **Do:** Run the full live demo twice, timing it. Fix anything that is slow or confusing.
- **Done when:** two clean runs inside 2 to 4 minutes.

### P093: Fresh-clone test on a clean machine
- **Owner:** D | **Depends:** P084, P087 | **Est:** M
- **Do:** Clone the repo on a machine (or fresh folder) that has not run it and follow only the README.
- **Done when:** the project runs using only README instructions. Fix the README for every gap.

### P094: Dry run: proof server, wallets, funds
- **Owner:** D | **Depends:** P071, P092 | **Est:** M
- **Do:** Follow `docs/DEMO_CHECKLIST.md` start to finish. Confirm both wallets have DUST.
- **Done when:** the checklist is fully ticked and the demo works from a cold start.

### P095: Record the demo video
- **Owner:** C | **Depends:** P094 | **Est:** L
- **Do:** Record the screen at 1080p with clear audio, using the script. Zoom the browser so text is readable. Do several takes if needed.
- **Done when:** one good raw recording exists.

### P096: Edit to 2 to 4 minutes and upload
- **Owner:** C | **Depends:** P095 | **Est:** M
- **Do:** Trim to 2 to 4 minutes. Upload (for example to YouTube as unlisted or public) and test the link in a private window.
- **Done when:** the link plays and the length is between 2:00 and 4:00.

### P097: Final repo check
- **Owner:** D | **Depends:** P093, P088 | **Est:** S
- **Do:** Tick through: public repo, Apache 2.0, README complete, docs folder complete, video link in README, no secrets, latest code on `main`.
- **Done when:** every item is ticked.

### P098: Submit the project
- **Owner:** ALL | **Depends:** P096, P097 | **Est:** S
- **Do:** Submit through the organizers' official channel with the repo link, video link and required details. Aim for **13 Dec**; the hard deadline is **14 Dec, 12:00 noon**. Save a screenshot or confirmation.
- **Done when:** submission is confirmed.

### P099: Pitch and Q&A practice
- **Owner:** ALL | **Depends:** P091, P098 | **Est:** L
- **Do:** Rehearse the finale pitch at least 5 times. Prepare answers to likely questions: Why blockchain? Why Midnight? Who pays? What about data protection law? What stops someone guessing a fingerprint? How do you onboard insurers?
- **Done when:** the pitch fits its time limit and everyone can answer the questions above.

### P100: Finale day checklist
- **Owner:** ALL | **Depends:** P099 | **Est:** S
- **Do:** On 17 Dec bring: laptops, chargers, wallet access, the proof server ready, the demo checklist, the PDF deck, the video as a backup, and an offline copy of the repo. Arrive early at the University of Kelaniya and test the projector connection.
- **Done when:** the team has presented.

---

## 5. Fallback plan (use if behind schedule)

| If this is late | Then |
|---|---|
| P064 (end-to-end) not done by 10 Dec | Demo with a CLI script plus contract tests, and a UI mockup. A working contract beats a broken app. |
| Proof generation is unreliable | Pre-record the proof step, mention it honestly, and keep the live part to the result. |
| Wallet or network issues | Demo on the local network. |
| Phase 6 not started by 10 Dec | Skip it completely. List it as "next steps". |
| Docs not finished by 11 Dec | Prioritize: README, privacy model, business model, in that order. |

---

## 6. Dependency map (critical path)

```
P020 (Hello World, all)
  -> P026 (versions gate)
      -> P027..P037 (contract compiles)
          -> P038..P046 (tests, privacy review)
          -> P053..P054 (deploy)
      -> P047..P052 (UI + providers)
          -> P055..P064 (full flow, MVP)
              -> P065..P072 (polish, freeze)
                  -> P089..P098 (demo, submit)
                      -> P099..P100 (finale)

Parallel track (role C): P079..P083 can run any time before P084..P088.
```

**Critical path items:** P020, P026, P037, P051, P059, P064, P072, P095, P098.
