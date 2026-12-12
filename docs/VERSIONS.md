# Pinned versions (P026, DRAFT: owner D must confirm against the official compatibility matrix)

Checked on 5 Dec 2026. What is marked "verified" was actually installed and used to compile and test this repo.

| Component | Version | Status |
|---|---|---|
| Node.js | 22.12+ (tested on 22.23) | verified |
| Yarn | 1.22.x (workspaces) | verified |
| Compact toolchain (`compact update 0.36.0`) | compactc 0.36.0 | **verified**: contract compiles |
| Compact language (`pragma language_version`) | 0.28 | **verified** |
| `@midnight-ntwrk/compact-runtime` | 0.21.0 (the version compactc 0.36.0 output checks for) | **verified**: tests pass |
| Midnight.js (`@midnight-ntwrk/midnight-js-*`) | 5.0.1 (all packages same version) | to verify with Lace (example-hello-world uses 5.0.0) |
| Wallet SDK | per example-hello-world (`@midnight-ntwrk/wallet-sdk`) | to verify |
| Proof server image | `midnightntwrk/proof-server:9.0.1` (hello-world compose) or 9.0.2 (release notes) | to verify: must match network |
| Indexer (local stack) | `midnightntwrk/indexer-standalone:4.4.101` | from hello-world compose.yml |
| Node (local stack) | `midnightntwrk/midnight-node:2.1.101` | from hello-world compose.yml |
| Dev network | local (`undeployed`) via hello-world `compose.yml` | proposed |
| Demo network | Preview | proposed (newest ledger) |

## Watch out
- On 3 Dec 2026 a package `@midnightntwrk/midnight-js-compact` **6.0.0** appeared under a new npm scope (`@midnightntwrk`, no hyphen). Don't mix scopes or majors. Stay on 5.0.x unless the docs say otherwise.
- The official bboard example's `main` branch is still on Midnight.js 4.1.1; example-hello-world is on 5.0.0. Copy provider code from **hello-world** for 5.x.
- `compact compile` needs internet the first time to download proving parameters (`srs.midnight.network`). `compact compile --skip-zk` works offline for tests and the simulator UI.
