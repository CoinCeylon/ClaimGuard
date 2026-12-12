// SPDX-License-Identifier: Apache-2.0
// Private-side (off-chain) implementations of the contract's witnesses.
// Everything in ClaimGuardPrivateState stays on the insurer's device.

import type { WitnessContext } from "@midnight-ntwrk/compact-runtime";
import type { ClaimData, Ledger } from "./managed/claimguard/contract/index.js";

export type ClaimGuardPrivateState = {
  /** The insurer's (or admin's) secret key. Never leaves the device. */
  readonly secretKey: Uint8Array;
  /** The claim currently being checked. Set by the app before calling submitClaim. */
  readonly claim: ClaimData | null;
};

export const createPrivateState = (secretKey: Uint8Array): ClaimGuardPrivateState => ({
  secretKey,
  claim: null,
});

export const witnesses = {
  secretKey: ({ privateState }: WitnessContext<Ledger, ClaimGuardPrivateState>): [ClaimGuardPrivateState, Uint8Array] =>
    [privateState, privateState.secretKey],

  claimData: ({ privateState }: WitnessContext<Ledger, ClaimGuardPrivateState>): [ClaimGuardPrivateState, ClaimData] => {
    if (!privateState.claim) throw new Error("No claim loaded into private state");
    return [privateState, privateState.claim];
  },

  // Finds this insurer's leaf in the public Merkle tree. The path itself stays private;
  // the contract only discloses the resulting root.
  insurerPath: ({ privateState, ledger }: WitnessContext<Ledger, ClaimGuardPrivateState>, pk: Uint8Array) => {
    const path = ledger.insurers.findPathForLeaf(pk);
    if (!path) throw new Error("Insurer not registered");
    return [privateState, path] as [ClaimGuardPrivateState, typeof path];
  },
};
