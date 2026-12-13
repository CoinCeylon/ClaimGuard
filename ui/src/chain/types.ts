// SPDX-License-Identifier: Apache-2.0
// One interface, two backends: the in-browser simulator (works offline, used for
// development and as the demo fallback) and the real Midnight network.
import type { ClaimData } from "../../../contract/src/managed/claimguard/contract/index.js";

export type Insurer = { id: string; name: string; secretKey: Uint8Array; publicKey: Uint8Array };

export type PublicLedgerView = {
  adminKey: string;
  insurerTreeRoot: string;
  fingerprints: string[];
  totalChecks: bigint;
  duplicatesFound: bigint;
};

/** Progress stages shown in the UI while a transaction runs. */
export const CHECK_STAGES = ["Prepare private inputs", "Compute fingerprint", "Generate zero-knowledge proof", "Update public ledger"] as const;
export const REGISTER_STAGES = ["Prove admin rights", "Add key to insurer tree", "Generate zero-knowledge proof", "Update public ledger"] as const;

export type CallOptions = {
  /** Called with the index into CHECK_STAGES / REGISTER_STAGES as work progresses. */
  onStage?: (stage: number) => void;
  /** Skip the artificial waits (used when replaying saved demo state). */
  fast?: boolean;
};

export interface ClaimGuardBackend {
  readonly mode: "simulator" | "midnight";
  /** Admin registers an insurer's PUBLIC key. */
  registerInsurer(admin: Insurer, insurerPublicKey: Uint8Array, opts?: CallOptions): Promise<void>;
  /** Registered insurer checks a claim. Returns true if it is a possible duplicate. */
  submitClaim(insurer: Insurer, claim: ClaimData, opts?: CallOptions): Promise<boolean>;
  readLedger(): Promise<PublicLedgerView>;
  isRegistered(publicKey: Uint8Array): Promise<boolean>;
}
