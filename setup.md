# ClaimGuard LK: Setup Guide for Judges

Run ClaimGuard LK on your own computer in about 5 minutes.

- **You only need Node.js 22.12 or newer.**
- No wallet, no Docker, no Compact compiler, no test tokens.
- The app runs in **simulator mode**: the compiled Compact contract runs inside your browser.
- All companies, people and claims in the app are fictional.

---

## 1. Check Node.js

```
node -v
```

It must show `v22.12` or higher. If not, download the latest version from https://nodejs.org.

## 2. Get the code

```
git clone https://github.com/CoinCeylon/ClaimGuard.git
cd ClaimGuard
```

## 3. Install, test and run

```
npm install
npm test
npm run dev
```

- `npm install` finishes without errors.
- `npm test` ends with all 20 tests passed.
- `npm run dev` starts the app. Leave it running.

Open **http://localhost:5173** in your browser. If the port is busy, use the address that `npm run dev` prints.

On Windows, use PowerShell or WSL. Yarn also works (`yarn install`, `yarn test`, `yarn dev`).

---

## 4. Try the app (5 minutes)

1. Click **Set up demo** in the banner. This registers **Ceylon Shield** and **Island Mutual**.
2. With **Acting as: Ceylon Shield**, open **Claims inbox**, then on claim `CS-24017` click **Check for duplicates**.
   Expected: green **New claim registered**.
3. Switch **Acting as** to **Island Mutual**, then on claim `IM-8812` click **Check for duplicates**.
   Same accident, typed differently. Expected: amber **Possible duplicate**.
4. Look at the **What the chain sees** panel. It shows only a fingerprint and "some registered insurer". No car number, no customer, no company name.
5. Open the **Public ledger** tab. Expected: 1 fingerprint, 2 checks, 1 duplicate. No names anywhere.
6. Switch to **Lanka Secure**, open **Check a claim**, click **Load demo claim**, then **Check**.
   Expected: rejected, because it is not a registered member.
7. Switch back to **Ceylon Shield** and check `CS-24017` again.
   Expected: "You already checked this claim" (no false duplicate).

To start over: **Admin** tab, then **Reset simulator**, then reload the page.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm install` fails with an `edgesOut` error | Make sure the `.npmrc` file is in the project folder, or use `yarn install` |
| Errors about Node version or syntax | Install Node.js 22.12 or newer |
| Port 5173 already in use | Use the address `npm run dev` prints |
| App state looks odd | Admin tab, then **Reset simulator**, then reload |

## Note on the integration level

The demo runs our compiled Compact contract locally in a simulator. Deploying to Midnight's Preview network is the next step. Details are in the main README.