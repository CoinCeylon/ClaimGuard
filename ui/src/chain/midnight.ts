// SPDX-License-Identifier: Apache-2.0
// Real Midnight backend: Lace wallet + local proof server + indexer + deployed contract.
//
// STATUS: NOT WIRED YET. This is parts P048-P059 (owner B). It must be finished and
// tested on a machine with Lace, the proof server and tDUST, which is why it is a
// skeleton. Follow docs/MIDNIGHT_WIRING.md step by step. Verify every API name against
// https://docs.midnight.network/ and the pinned versions in docs/VERSIONS.md.
//
// The UI only talks to the ClaimGuardBackend interface, so once this class works
// you switch with VITE_BACKEND=midnight and nothing else in the UI changes.
import type { ClaimData } from "../../../contract/src/managed/claimguard/contract/index.js";
import type { CallOptions, ClaimGuardBackend, Insurer, PublicLedgerView } from "./types";

const notYet = (part: string) => new Error(`Midnight backend not wired yet (${part}). Use VITE_BACKEND=simulator or finish docs/MIDNIGHT_WIRING.md.`);

/** Returns the Lace (or other) Midnight wallet injected into the page, if any. (P049) */
export function detectMidnightWallet(): unknown | undefined {
  const w = (window as unknown as { midnight?: Record<string, unknown> }).midnight;
  return w ? Object.values(w).find((x) => !!x && typeof x === "object") : undefined;
}

export class MidnightBackend implements ClaimGuardBackend {
  readonly mode = "midnight" as const;

  // P051: build providers (privateState, publicData, zkConfig, proof, wallet, midnight, config{networkId, ttlSeconds})
  // P055: findDeployedContract / join by VITE_CONTRACT_ADDRESS
  static async connect(): Promise<MidnightBackend> {
    if (!detectMidnightWallet()) throw new Error("No Midnight wallet found. Install Lace and enable Midnight.");
    throw notYet("P051/P055");
  }

  // P056: submitCallTx(providers, { circuitId: "registerInsurer", args: [insurerPublicKey], ... })
  async registerInsurer(_admin: Insurer, _insurerPublicKey: Uint8Array, _opts?: CallOptions): Promise<void> { throw notYet("P056"); }

  // P058: write { secretKey, claim } into private state, then
  // P059: submitCallTx(providers, { circuitId: "submitClaim", args: [], ... }) and read the boolean result
  async submitClaim(_insurer: Insurer, _claim: ClaimData, _opts?: CallOptions): Promise<boolean> { throw notYet("P058/P059"); }

  // publicDataProvider.queryContractState(address) -> ledger(state.data)
  async readLedger(): Promise<PublicLedgerView> { throw notYet("P055"); }
  async isRegistered(_pk: Uint8Array): Promise<boolean> { throw notYet("P055"); }
}
