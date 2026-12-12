# Problem and users (P079)

## The problem
A vehicle is damaged in one accident. The owner claims repairs from Insurer A, then claims the same accident from Insurer B (for example where a vehicle has overlapping cover, or through a fraudulent second policy). Each insurer checks the claim against **its own** records, finds nothing wrong, and pays. The second payout is a loss that is eventually passed on to every honest policyholder as higher premiums.

Insurers can't simply compare lists: claims records contain personal data (names, NIC, phone, addresses, medical details), they are commercially sensitive, and from **1 January 2027** handling them falls under the core obligations of the Personal Data Protection Act.

## Who suffers
- **General insurers** (14 in Sri Lanka): direct claim losses and investigation costs.
- **Honest customers**: higher premiums.
- **The regulator (IRCSL)**: market-wide fraud it can't see.

## Who the user is
- Primary: **claims officers and fraud teams** at motor insurers. They want a fast "check before you pay" step inside their existing workflow.
- Secondary: the **consortium admin** (for example run with the Insurance Association of Sri Lanka) who onboards insurers.

## Current workarounds
- Manual phone or email checks between insurers' fraud teams: slow, inconsistent, and they still leak personal data.
- Assessor and workshop panels: catch some inflated claims, not cross-insurer duplicates.
- The new IRCSL/CRIB Centralised Insurance Data Repository (2026): a central database run by one operator. It addresses visibility, but every insurer must trust one party with pooled claims data.

## What ClaimGuard changes
Insurers share **only a keyed hash** of three fields both insurers will have for the same accident (vehicle number, incident date, police report reference). A Midnight smart contract answers "possible duplicate: yes/no". No central database of personal data exists, and the chain doesn't even learn which insurer asked.
