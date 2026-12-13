# Demo video narration, word for word (about 3 min 30 s)

Read at a calm pace (about 140 words per minute). Word counts are given so you can check timing. **[Brackets]** are screen actions, not spoken.

Before recording: `yarn dev`, browser zoom 125%, Admin → **Reset simulator**, then reload. Leave the "Set up demo" banner showing.

---

## 1. Problem: 0:00 – 0:30 · Speaker C · ~70 words
**[Title slide, then problem slide]**

> Hi, we're team ClaimGuard LK.
>
> Imagine one car accident in Kandy. The owner claims repairs from one insurer, and then claims the same accident again from a second insurer. Each company checks only its own records, finds nothing wrong, and pays.
>
> Insurers can't simply compare lists, because claims are full of personal data. And from January 2027, Sri Lanka's Personal Data Protection Act makes sharing that data even harder.

## 2. Idea: 0:30 – 1:00 · Speaker C · ~70 words
**[Architecture slide]**

> Our idea: share a fingerprint, not the data.
>
> Each insurer turns three details, the vehicle number, the incident date and the police report reference, into a one-way hash, mixed with a secret shared only by member insurers.
>
> A smart contract on Midnight stores these fingerprints and answers one question: has another insurer already filed this accident? Yes or no. Nothing else leaves the insurer.

## 3. Live demo: 1:00 – 2:15 · Speaker B · ~170 words
**[App, Claims inbox. Click "Set up demo", let the steps play]**

> This is ClaimGuard. First, the consortium admin registers two fictional insurers, Ceylon Shield and Island Mutual.

**[Ceylon Shield → CS-24017 → Check for duplicates. Let the four steps play]**

> I'm a claims officer at Ceylon Shield. This claim is for vehicle CAB 1234. I click check. The proof is generated on my own machine, and the result is: new claim registered.

**[Switch "Acting as" to Island Mutual → IM-8812]**

> Now I'm at Island Mutual. The same customer claims the same accident, but our staff typed it differently: lowercase, with dashes, and the date written the other way round. ClaimGuard normalizes it first.

**[Check for duplicates → amber card]**

> Possible duplicate. Island Mutual can investigate before paying.

**[Point at "What the chain sees"]**

> On the right is everything the blockchain sees: a fingerprint, and "some registered insurer". Not the car, not the customer, not even which company asked.

**[Public ledger tab]**

> The public ledger has one fingerprint, two checks, one duplicate caught. No names anywhere.

**[Switch to Lanka Secure → Load demo claim → Check → error]**

> And a company that isn't a registered member is simply rejected.

## 4. Why Midnight: 2:15 – 2:50 · Speaker A · ~80 words
**[Slide with the submitClaim code and the public/private table]**

> Why Midnight? A normal public blockchain would expose everything, and a shared database needs everyone to trust one operator.
>
> On Midnight, our Compact contract runs as a zero-knowledge proof. The compiler forces us to mark every value we make public with disclose. We disclose only two things: the fingerprint, and the root of a Merkle tree of registered insurers. That Merkle proof is how an insurer proves it's a member without revealing which member it is.

## 5. Business and close: 2:50 – 3:30 · Speaker C · ~90 words
**[Business slide, then final slide]**

> Who pays? Insurers, per check or with a yearly subscription, because one duplicate caught can be worth more than a whole year's fee.
>
> We'd start with a pilot with two insurers, then grow into a consortium with the Insurance Association of Sri Lanka.
>
> The regulator has already launched a central claims database to tackle this exact problem, so the need is real. ClaimGuard offers a privacy-first way to do the matching, where no one holds everyone's data.
>
> Thank you. ClaimGuard LK: check the claim, not the customer.

---

**If you're running long:** cut the Lanka Secure step in section 3 (saves ~10 s) and the last sentence of section 4.

**Say only what is true:** this demo runs the compiled contract in the in-browser simulator. If asked, or in the description, say: "The demo runs our compiled Compact contract locally; deploying to Midnight's Preview network is our next step."
