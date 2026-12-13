# Demo checklist (P071 draft, owner D)

## Simulator demo (always works, no network)
- [ ] `yarn install && yarn compact:fast && yarn test` all green
- [ ] `cp ui/.env.example ui/.env`, `VITE_BACKEND=simulator`
- [ ] `yarn dev`, browser zoom 125%, one window
- [ ] Admin → **Reset simulator**, reload, then click **Set up demo** on camera (or before recording)
- [ ] Follow README "Demo steps" / `docs/narration.md`
- [ ] A reload keeps the demo state (saved in the browser); to restart use Admin → "Reset simulator"

## Midnight network demo (once P064 passes)
- [ ] Docker running; proof server started with the tag in VERSIONS.md; `http://localhost:6300` reachable
- [ ] Two Chrome profiles: "Ceylon Shield" and "Island Mutual", each with its own TEST Lace wallet
- [ ] Both wallets on the demo network (Preview), proof server set to `http://localhost:6300` in Lace
- [ ] Both wallets show tNIGHT **and DUST** (check 1 hour before; DUST takes time)
- [ ] Admin wallet funded too (registers insurers)
- [ ] Decide: reuse the contract in `DEPLOYMENTS.md` (insurers already registered) or deploy fresh and register both
- [ ] One full dry run, then don't touch anything
- [ ] Backup: screen recording of a successful run + simulator mode ready in another tab
