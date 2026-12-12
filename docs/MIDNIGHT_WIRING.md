# Wiring the real Midnight backend (P048–P059, owner B)

The contract, witnesses, normalization and the whole UI already work against the **simulator** (the same compiled contract running in the browser). What's left is replacing `ui/src/chain/midnight.ts` with real calls. The UI talks only to the `ClaimGuardBackend` interface (`ui/src/chain/types.ts`), so nothing else changes.

Do this on a machine where P020 (Hello World) works. Copy code from **example-hello-world** (Midnight.js 5.0.0), not bboard `main` (still 4.1.1). Verify every name in https://docs.midnight.network/.

## Step 1 (P048): packages
Install in `ui/`, **all `midnight-js-*` on one version** from `VERSIONS.md`:
`midnight-js-contracts`, `midnight-js-protocol`, `midnight-js-types`, `midnight-js-http-client-proof-provider`, `midnight-js-indexer-public-data-provider`, `midnight-js-fetch-zk-config-provider` (browser), `midnight-js-level-private-state-provider` (or an in-memory one first), `midnight-js-network-id`, and `@midnight-ntwrk/dapp-connector-api`.

## Step 2 (P049–P050): connect Lace
`detectMidnightWallet()` already finds `window.midnight`. Follow the bboard `connectToWallet` pattern: `initialAPI.connect(networkId)` → `connectedAPI`, then `connectedAPI.getConfiguration()` gives `indexerUri`, `indexerWsUri`, `proverServerUri`. Show the short address and network in the header.

## Step 3 (P051): providers
Shape (from hello-world `src/providers.ts` + bboard `initializeProviders`):
```ts
{
  privateStateProvider,          // P052
  publicDataProvider: indexerPublicDataProvider(config.indexerUri, config.indexerWsUri),
  zkConfigProvider: new FetchZkConfigProvider(window.location.origin, fetch.bind(window)),
  proofProvider: httpClientProofProvider(config.proverServerUri, zkConfigProvider),
  walletProvider: { getCoinPublicKey, getEncryptionPublicKey, balanceTx },  // via connectedAPI
  midnightProvider: { submitTx },                                           // via connectedAPI
  config: { networkId, ttlSeconds: 3600 },                                  // required in 5.x
}
```
`yarn compact` (full, not `--skip-zk`) and copy `contract/src/managed/claimguard/{keys,zkir}` into `ui/public/` so the fetch provider finds them.

## Step 4 (P052): private state
Private state type is `ClaimGuardPrivateState` from `contract/src/witnesses.ts`: `{ secretKey, claim }`. On first run generate a random 32-byte `secretKey` (`crypto.getRandomValues`) and store it. Use a stable `privateStateId` like `claimguard-<insurerId>`.

## Step 5 (P053–P054): deploy
Build a compiled contract the way hello-world's `contracts/index.ts` does, but with our witnesses:
```ts
CompiledContract.make('ClaimGuard', Contract).pipe(
  CompiledContract.withWitnesses(witnesses),
  CompiledContract.withCompiledFileAssets(zkConfigPath))
```
`deployContract(providers, { compiledContract, privateStateId, initialPrivateState, args: [publicKeyOf(adminSecretKey)] })`. Check how constructor args are passed in the 5.x docs. Record the address in `ui/.env` and `docs/DEPLOYMENTS.md`.

## Step 6 (P055): join
`findDeployedContract(...)` with `VITE_CONTRACT_ADDRESS`. `readLedger()` = `publicDataProvider.queryContractState(address)` → `ledger(state.data)` → map to `PublicLedgerView` exactly as `simulator.ts` does.

## Step 7 (P056, P058, P059): calls
- `registerInsurer`: `submitCallTx(providers, { compiledContract, contractAddress, privateStateId, circuitId: 'registerInsurer', args: [insurerPublicKey] })`, signed by the admin's browser.
- `submitClaim`: first `privateStateProvider.set(privateStateId, { secretKey, claim })`, then `submitCallTx(... circuitId: 'submitClaim', args: [])`. Read the boolean from the call result (check the 5.x result shape: `private.result` or similar).

## Step 8: insurer onboarding (real mode)
Each insurer's browser shows its **public key** (`publicKeyOf(secretKey)`) with a copy button; the admin pastes it into the Admin screen. Replace the demo identities in `identities.ts` for midnight mode.

## Done when (P064)
Two browsers (two Lace wallets), both registered: A gets "New claim registered", B gets "Possible duplicate" on the same accident, twice in a row on the demo network.
