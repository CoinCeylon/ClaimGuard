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

export interface ClaimGuardBackend {
  readonly mode: "simulator" | "midnight";
  /** Admin registers an insurer's PUBLIC key. */
  registerInsurer(admin: Insurer, insurerPublicKey: Uint8Array): Promise<void>;
  /** Registered insurer checks a claim. Returns true if it is a possible duplicate. */
  submitClaim(insurer: Insurer, claim: ClaimData): Promise<boolean>;
  readLedger(): Promise<PublicLedgerView>;
  isRegistered(publicKey: Uint8Array): Promise<boolean>;
}
