# Compact notes (starter for P021/P023 — A should read the docs and extend these in their own words)

- `ledger` fields are public on-chain state. `export ledger x: T;` makes it readable from TypeScript.
- `circuit` = function that becomes a ZK circuit. `export circuit` can be called as a transaction. `export pure circuit` touches no ledger/witness and can be called from TS for free (we use this for `publicKeyOf`, `fingerprintOf`).
- `witness f(): T;` is declared in Compact, implemented in TypeScript (`contract/src/witnesses.ts`). It runs on the user's machine and returns private data. Signature in TS: `(context, ...args) => [newPrivateState, value]`.
- `disclose(x)` = "I intend to make this public". The compiler refuses to compile if witness-derived data reaches the ledger or a return value without it.
- `persistentHash<T>(value)` → `Bytes<32>`, stable across versions; `pad(32, "text")` makes a `Bytes<32>` from a string literal.
- `Set<T>`: `insert`, `member`, `size`. `Counter`: `increment(n)`.
- `HistoricMerkleTree<depth, T>`: `insert(leaf)`, `checkRoot(root)` accepts current or past roots. Proof of membership: witness returns a `MerkleTreePath`, circuit computes `merkleTreePathRoot<depth, T>(path)` and checks it. TS side: `ledger.insurers.findPathForLeaf(leaf)`.
- bboard pattern: secret key witness → `publicKey(sk)` hash with a domain tag → compare against stored owner.
- Generated circuits in compact-runtime 0.21 are **async** and take a `CircuitContext` built with `createCircuitContext({...})` (see `contract/src/test/simulator.ts`).
