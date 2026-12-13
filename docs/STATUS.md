# Status (copy of PLAN.md index)

`[x]` done in repo · `[~]` drafted / needs a team action · `[ ]` todo

Last update: 12 Dec 2026 (v0.3: UI fixes, CI, screenshots, narration)

| Done | ID | Title | Owner | Depends | Est | Notes |
|---|---|---|---|---|---|---|
| [ ] | P001 | Confirm roles and contacts | ALL | none | S |  |
| [ ] | P002 | Create GitHub repo with Apache 2.0 | D | P001 | S |  |
| [x] | P003 | Add README skeleton and .gitignore | D | P002 | S |  |
| [x] | P004 | Create folder structure | D | P002 | S |  |
| [~] | P005 | Set Git workflow rules | D | P002 | S | written; team must read it + enable branch protection |
| [ ] | P006 | Set up team chat and daily sync | C | P001 | S |  |
| [~] | P007 | Add plan and guide into docs | C | P004 | S | plan copied; guide added as GUIDE.pdf |
| [~] | P008 | Write AI context and status files | C | P007 | S | written; updated with current design |
| [ ] | P009 | Install Node.js 22.12+ | ALL | none | S |  |
| [ ] | P010 | Install and configure Git | ALL | none | S |  |
| [ ] | P011 | Install Docker Desktop | ALL | none | M |  |
| [ ] | P012 | Windows only: set up WSL | ALL | P011 | M |  |
| [ ] | P013 | Install VS Code and Compact extension | ALL | none | S |  |
| [ ] | P014 | Install Compact compiler and pin toolchain | ALL | P009 | M |  |
| [ ] | P015 | Start the local proof server | ALL | P011 | S |  |
| [ ] | P016 | Install Lace and create TEST wallet | ALL | none | S |  |
| [ ] | P017 | Point Lace to the local proof server | ALL | P015, P016 | S |  |
| [ ] | P018 | Get tNIGHT from the faucet | ALL | P016 | S |  |
| [ ] | P019 | Register for DUST generation | ALL | P018 | S |  |
| [ ] | P020 | Run the Hello World example | ALL | P014, P015, P017, P019 | M |  |
| [~] | P021 | Learn Compact core concepts | A | P013 | M | starter notes in notes-compact.md; A still learns |
| [ ] | P022 | Practice in the browser Compact IDE | A | P021 | M |  |
| [ ] | P023 | Read the bboard contract | A | P020 | M |  |
| [ ] | P024 | Read the bboard api package | B | P020 | M |  |
| [ ] | P025 | Read the bboard UI and wallet connect | B | P020 | M |  |
| [~] | P026 | GATE: choose network and pin versions | D | P020 | M | VERSIONS.md drafted; D confirms vs compatibility matrix |
| [x] | P027 | Scaffold contract package | A | P004, P026 | M |  |
| [x] | P028 | Write minimal compiling contract | A | P027 | M |  |
| [x] | P029 | Add ClaimData struct | A | P028 | S |  |
| [x] | P030 | Add claimData witness | A | P029 | S |  |
| [x] | P031 | Add secretKey witness and publicKeyOf | A | P028 | M |  |
| [x] | P032 | Add admin setup | A | P031 | M |  |
| [x] | P033 | Add registerInsurer circuit | A | P032 | M |  |
| [x] | P034 | Add submitClaim circuit | A | P030, P031 | L |  |
| [x] | P035 | Add insurer authorization check | A | P033, P034 | M |  |
| [x] | P036 | Fix disclose() errors | A | P035 | M |  |
| [~] | P037 | Compile cleanly and commit | A | P036 | M | compiles; needs PR merged after push |
| [x] | P038 | Set up contract test harness | D | P037 | M |  |
| [x] | P039 | Test: new claim returns false | D | P038 | S |  |
| [x] | P040 | Test: duplicate returns true | D | P039 | S |  |
| [x] | P041 | Test: different claim returns false | D | P039 | S |  |
| [x] | P042 | Test: unregistered insurer rejected | D | P039 | S |  |
| [x] | P043 | Test: non-admin cannot register | D | P039 | S |  |
| [x] | P044 | Write normalizeClaimInput helper and tests | B | P004 | M |  |
| [x] | P045 | Pepper handling via env var | A | P037 | S |  |
| [~] | P046 | Privacy review and tag v0.1-contract | A | P040, P041, P042, P043, P045 | M | privacy review done; push + tag v0.1-contract |
| [x] | P047 | Scaffold React UI | B | P004, P026 | M |  |
| [ ] | P048 | Install pinned Midnight.js packages | B | P047 | M |  |
| [ ] | P049 | Wallet connect button | B | P048, P025 | M |  |
| [ ] | P050 | Show wallet and network status | B | P049 | S |  |
| [ ] | P051 | Set up providers | B | P048, P024 | L |  |
| [ ] | P052 | Configure private state storage | B | P051 | M |  |
| [ ] | P053 | Write deploy script | B | P037, P051 | L |  |
| [ ] | P054 | Deploy contract and record address | B | P053 | M |  |
| [ ] | P055 | Join contract from the UI | B | P054 | M |  |
| [ ] | P056 | Admin page: register insurer | B | P055, P033 | M |  |
| [x] | P057 | Claim form UI | B | P047, P044 | M |  |
| [ ] | P058 | Wire form to witness data | B | P057, P055 | M |  |
| [ ] | P059 | Call submitClaim from the UI | B | P058, P056 | L |  |
| [x] | P060 | Proof progress spinner | B | P059 | S |  |
| [x] | P061 | Result card | B | P059 | M |  |
| [~] | P062 | Error handling | B | P059 | M | friendly messages written; trigger each on real network |
| [x] | P063 | "What the chain sees" panel | B | P061 | M |  |
| [~] | P064 | Two-insurer end-to-end test, tag v0.2-mvp | ALL | P060, P061, P062, P063 | L | passes in simulator mode; repeat on real network |
| [x] | P065 | Load demo claim button | B | P064 | S |  |
| [x] | P066 | Insurer A and B switcher | B | P064 | M |  |
| [x] | P067 | Mock back-office claims list | B | P064 | M |  |
| [x] | P068 | Link claims list to submit form | B | P067 | S |  |
| [x] | P069 | Styling and branding pass | B | P064 | M |  |
| [x] | P070 | Loading and empty states | B | P064 | S |  |
| [~] | P071 | Demo wallet pre-funding checklist | D | P064 | S | DEMO_CHECKLIST.md drafted |
| [ ] | P072 | GATE: MVP freeze and stretch decision | ALL | P065 to P071 | S |  |
| [ ] | P073 | Decide the Cardano stretch feature | ALL | P072 | S |  |
| [ ] | P074 | Cardano wallet connect with Mesh SDK | B | P073 | L |  |
| [ ] | P075 | Get Cardano testnet ADA | B | P074 | S |  |
| [ ] | P076 | Choose Cardano data API | B | P073 | S |  |
| [ ] | P077 | Implement smallest hybrid feature | B | P075, P076 | L |  |
| [ ] | P078 | Test and document or cut the stretch | ALL | P077 | M |  |
| [x] | P079 | Write problem and users one-pager | C | none | M |  |
| [x] | P080 | Research three credible facts with sources | C | none | L |  |
| [x] | P081 | Write business model and assumptions | C | P079, P080 | L |  |
| [x] | P082 | Write architecture doc | C | P037 | M |  |
| [~] | P083 | Write privacy model doc | C | P046 | M | privacy-model.md complete; peer review |
| [~] | P084 | Write README setup and run section | D | P064 | M | README setup written for simulator; add real-network steps |
| [~] | P085 | Write README demo steps | C | P064 | S | demo steps written (simulator) |
| [ ] | P086 | Code cleanup and comments | ALL | P072 | M |  |
| [ ] | P087 | Verify license and repo hygiene | D | P072 | S |  |
| [ ] | P088 | Peer review of all docs | ALL | P081, P083, P084, P085 | M |  |
| [x] | P089 | Write the demo script | C | P072 | M | demo-script.md + narration.md written |
| [~] | P090 | Outline the pitch deck | C | P081 | S | pitch-outline.md drafted |
| [ ] | P091 | Build the slides | C | P090 | L |  |
| [ ] | P092 | Rehearse the demo twice | ALL | P089, P072 | M |  |
| [ ] | P093 | Fresh-clone test on a clean machine | D | P084, P087 | M |  |
| [ ] | P094 | Dry run: proof server, wallets, funds | D | P071, P092 | M |  |
| [ ] | P095 | Record the demo video | C | P094 | L |  |
| [ ] | P096 | Edit to 2 to 4 minutes and upload | C | P095 | M |  |
| [ ] | P097 | Final repo check | D | P093, P088 | S |  |
| [ ] | P098 | Submit the project | ALL | P096, P097 | S |  |
| [ ] | P099 | Pitch and Q&A practice | ALL | P091, P098 | L |  |
| [ ] | P100 | Finale day checklist | ALL | P099 | S |  |
