# Architecture (P082)

## Components

| Component | Where | Role |
|---|---|---|
| `contract/src/claimguard.compact` | Midnight chain | Public ledger + circuits `registerInsurer`, `submitClaim`; pure helpers `publicKeyOf`, `fingerprintOf` |
| `contract/src/witnesses.ts` | Insurer's browser | Supplies private data to circuits: secret key, claim data, Merkle path |
| `api/src/normalize.ts` | Insurer's browser | Makes `cab 1234` and `CAB-1234` identical before hashing |
| `ui/` | Insurer's browser | Claims inbox, check form, "what the chain sees", public ledger, admin |
| `ui/src/chain/simulator.ts` | Browser | Runs the real compiled contract in memory (dev + demo fallback) |
| `ui/src/chain/midnight.ts` | Browser | Real network: Lace + Midnight.js providers (being wired) |
| Proof server (Docker) | Insurer's machine | Generates ZK proofs locally; private data never leaves |
| Indexer | Midnight infra | Serves public ledger state to the app |
| Lace wallet | Browser extension | Balances and submits transactions, pays fees in DUST |

## Flow: submitting a claim

```
Claims officer
  │ 1. opens claim IM-8812 in the inbox
  ▼
UI: normalizeClaimInput → { CAB1234, 20261128, KDY20260451 }
  │ 2. + pepper (from env)  → ClaimData (fixed-size bytes)
  ▼
Private state: { secretKey, claim }
  │ 3. call submitClaim()
  ▼
Circuit runs locally, witnesses read private state:
  • me   = publicKeyOf(secretKey)
  • path = insurerPath(me)          (found in public Merkle tree)
  • assert merkleRoot(path) is a known root  → disclose ROOT only
  • fp   = fingerprintOf(claim)     → disclose FINGERPRINT only
  • dup  = claims.member(fp); if !dup insert fp; counters++
  │ 4. proof server creates ZK proof
  ▼
Wallet balances + submits tx → Midnight
  │ 5. result dup returned to UI
  ▼
Green "New claim registered" or amber "Possible duplicate"
```

## Ledger

| Field | Type | Contents |
|---|---|---|
| `admin` | `Bytes<32>` | hash of admin public key, set in constructor |
| `insurers` | `HistoricMerkleTree<10, Bytes<32>>` | up to 1,024 insurer public keys |
| `claims` | `Set<Bytes<32>>` | claim fingerprints |
| `totalChecks`, `duplicatesFound` | `Counter` | dashboard numbers |

## Design decisions (and where we differ from the original plan)

1. **Merkle tree instead of a `Set` for insurers.** The plan's version disclosed the caller's key hash in every `submitClaim`, which would publicly link each fingerprint to an insurer. With a Merkle membership proof, the chain sees only that *some* registered insurer called. Matches the plan's privacy goal ("which insurer filed which claim" is private).
2. **Admin key passed to the constructor** (plan P032 allowed this) rather than reading a witness in the constructor.
3. **Pure circuits `publicKeyOf` and `fingerprintOf`** are exported so the UI computes the same values without a transaction (used by the "what the chain sees" panel and the admin screen).
4. **Domain separation**: `"claimguard:insurer:"` for keys and `"claimguard:v1"` for fingerprints, so versions can change later without collisions.
5. **One backend interface, two implementations** (simulator and Midnight), so the UI and the demo don't depend on network availability.
