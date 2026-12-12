# Git workflow (P005)

1. **No direct pushes to `main`.** Turn on branch protection in GitHub settings (require 1 review).
2. One branch per part: `P034-submit-claim`.
3. Put the part ID in every commit: `P034: add submitClaim circuit`.
4. One reviewer per PR. The reviewer checks the part's "Done when" in `docs/PLAN.md`.
5. Merge only when "Done when" is met and `yarn test` passes.
6. Tick the part in `docs/STATUS.md` in the same PR.
7. Never commit `.env`, seed phrases, private keys or a real pepper. If you do by accident, tell the team at once: rotate the secret, then clean history.
