# Demo video script, 3:30 (P089, owner C)

Word-for-word lines: see [narration.md](narration.md).

| Time | Speaker | Screen | Say (summary, use your own words) |
|---|---|---|---|
| 0:00–0:30 | C | Title slide → problem slide | One accident, claimed from two insurers. Each insurer checks its own records and pays. They can't compare notes because claims data is private, and from January 2027 the PDPA tightens that further. |
| 0:30–1:00 | C | Architecture diagram | ClaimGuard: insurers share only a fingerprint (a keyed hash of vehicle number, date and police ref). A Midnight contract answers yes or no. |
| 1:00–2:15 | B | Live app | Ceylon Shield opens CS-24017 → New claim registered. Switch to Island Mutual, opens IM-8812, typed differently → Possible duplicate. Point at "What the chain sees": a hash, and "some registered insurer". Public ledger tab: no names. Lanka Secure (unregistered) is rejected. |
| 2:15–2:50 | A | Contract snippet + privacy table | Why Midnight: the check runs as a zero-knowledge proof on the insurer's own machine; we `disclose` only the fingerprint and a Merkle root, so even the insurer's identity stays hidden. A public chain would expose everything; a shared database needs a trusted operator. |
| 2:50–3:30 | C | Business slide | Insurers pay per check or by subscription; one caught duplicate can pay for a year. Pilot with two insurers, then a consortium with IASL. Complements the regulator's new central repository with a privacy-first option. |

Rules: 1080p, browser zoom 125%, pre-registered insurers if on the real network, one clean take, cut the proof wait if it's long (and say so).
