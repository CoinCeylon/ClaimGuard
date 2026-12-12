# Privacy model (P046 draft → P083)

## What is public, what is private

| Data | Visibility | How it is protected |
|---|---|---|
| Raw claim fields (vehicle no, date, police ref) | **Private** | Only used inside the circuit via the `claimData` witness; never disclosed |
| Customer name, NIC, amount, documents | **Private** | Never enter ClaimGuard at all |
| Pepper | **Private** (shared among insurers) | Part of the hashed input; never disclosed |
| Insurer secret key | **Private** | Witness; only `publicKeyOf(sk)` is computed |
| Which insurer called `submitClaim` | **Private** | Merkle membership proof; only the tree root is disclosed |
| Claim fingerprint | Public | Keyed hash; meaningless without the pepper |
| Duplicate yes/no | Public | The one fact we deliberately reveal |
| Registered insurer public keys | Public | Inserted by admin (`registerInsurer` discloses the key) |
| Admin key hash | Public | Set at deployment |
| Total checks / duplicates found | Public | Aggregate counters |

## Disclosure review of the contract (P036 / P046)

The compiler requires `disclose()` on anything derived from private data that reaches the ledger or the return value. The contract discloses exactly:

1. `adminKey` in the constructor (a public key hash, intended).
2. `insurerKey` in `registerInsurer` (a public key hash, intended).
3. The Merkle **root** in `submitClaim` (identical for every insurer, so it reveals nothing about which one called).
4. The **fingerprint** in `submitClaim` (intended).

The boolean result follows from (4) and public state. No raw `ClaimData` field is disclosed. Tests check that the ledger only ever contains `fingerprintOf(claim)`.

## Honest limitations

1. **Guessable fingerprints if the pepper leaks.** Vehicle numbers and dates are low-entropy. Anyone holding the pepper can hash guesses and test whether a claim exists. The pepper must be guarded like a key; a real consortium should rotate it per period (for example per quarter, with `claimguard:v1:2027Q1` tags), which then needs checks against the current and previous period.
2. **Every registered insurer holds the pepper**, so a malicious insider at one insurer can probe the ledger. Mitigation: rate limits off-chain, audit, and contractual terms. A stronger design would use a threshold or MPC service to compute the keyed hash so no single insurer holds the pepper.
3. **A "duplicate" result reveals a little**: that some other registered insurer has filed a claim with the same three fields. This is the intended disclosure.
4. **Timing and metadata.** Transaction timing and the paying wallet may let an observer correlate activity. Before making strong claims, check in the Midnight docs what a transaction reveals about the wallet that pays the DUST fee, and consider one shared submitting wallet per consortium.
5. **Registration is visible.** The admin's `registerInsurer` call publishes each insurer's public key hash, so membership of the consortium is public (not which claims they file).
6. **No revocation.** `HistoricMerkleTree` accepts old roots, so a removed insurer could still prove membership against an old root. A production version would use a non-historic tree with a short root window, or an epoch scheme.
7. **Exact matching only.** Different police references for the same accident, or typos, defeat the match. False positives are possible if two different accidents share all three fields (very unlikely with a police reference).
8. **Pepper in a browser env var** is acceptable for the demo only.

## Demo-day talking points
- "The chain sees a hash and a yes/no. It doesn't know the car, the customer or even which insurer asked."
- "If our pepper leaked, someone could test guesses; that's why the consortium manages and rotates it."
