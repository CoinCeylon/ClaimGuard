// SPDX-License-Identifier: Apache-2.0
// Runs the REAL compiled ClaimGuard contract in the browser (no chain, no proofs).
// Same circuits, same asserts, same ledger as on Midnight. Great for dev and as a demo fallback.
import {
  type ChargedState, type ContractState, type StateValue,
  createCircuitContext, createConstructorContext, sampleContractAddress,
} from "@midnight-ntwrk/compact-runtime";
import { Contract, ledger, type ClaimData } from "../../../contract/src/managed/claimguard/contract/index.js";
import { witnesses, createPrivateState, type ClaimGuardPrivateState } from "../../../contract/src/witnesses.js";
import { toHex } from "../../../contract/src/encode.js";
import type { ClaimGuardBackend, Insurer, PublicLedgerView } from "./types";

const COIN_PK = "0".repeat(64);
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class SimulatorBackend implements ClaimGuardBackend {
  readonly mode = "simulator" as const;
  private contract = new Contract<ClaimGuardPrivateState>(witnesses);
  private address = sampleContractAddress();
  private state!: ContractState | StateValue | ChargedState;

  static async create(admin: Insurer): Promise<SimulatorBackend> {
    const b = new SimulatorBackend();
    const r = await b.contract.initialState(createConstructorContext(createPrivateState(admin.secretKey), COIN_PK), admin.publicKey);
    b.state = r.currentContractState.data;
    return b;
  }

  private ctx(circuitId: string, ps: ClaimGuardPrivateState) {
    return createCircuitContext({ circuitId, contractAddress: this.address, coinPublicKeyOrZswapState: COIN_PK, contractState: this.state, privateState: ps });
  }

  private l() { return ledger(this.state as StateValue); }

  async registerInsurer(admin: Insurer, insurerPublicKey: Uint8Array) {
    await delay(600); // mimic proof time so the UI flow looks like the real thing
    const r = await this.contract.impureCircuits.registerInsurer(this.ctx("registerInsurer", createPrivateState(admin.secretKey)), insurerPublicKey);
    this.state = r.context.callContext.currentQueryContext.state;
  }

  async submitClaim(insurer: Insurer, claim: ClaimData) {
    await delay(1200);
    const ps = { ...createPrivateState(insurer.secretKey), claim };
    const r = await this.contract.impureCircuits.submitClaim(this.ctx("submitClaim", ps));
    this.state = r.context.callContext.currentQueryContext.state;
    return r.result;
  }

  async isRegistered(pk: Uint8Array) { return this.l().insurers.findPathForLeaf(pk) !== undefined; }

  async readLedger(): Promise<PublicLedgerView> {
    const l = this.l();
    return {
      adminKey: toHex(l.admin),
      insurerTreeRoot: l.insurers.root().field.toString(16).padStart(64, "0"),
      fingerprints: [...l.claims].map(toHex),
      totalChecks: l.totalChecks,
      duplicatesFound: l.duplicatesFound,
    };
  }
}
