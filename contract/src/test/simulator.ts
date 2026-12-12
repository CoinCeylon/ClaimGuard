// SPDX-License-Identifier: Apache-2.0
// Runs the contract in memory (no chain, no proofs) so we can unit-test it.
import {
  type ChargedState,
  type ContractState,
  type StateValue,
  createCircuitContext,
  createConstructorContext,
  sampleContractAddress,
} from "@midnight-ntwrk/compact-runtime";
import { Contract, type Ledger, ledger, pureCircuits, type ClaimData } from "../managed/claimguard/contract/index.js";
import { type ClaimGuardPrivateState, witnesses, createPrivateState } from "../witnesses.js";

const COIN_PK = "0".repeat(64);

export class ClaimGuardSimulator {
  readonly contract = new Contract<ClaimGuardPrivateState>(witnesses);
  readonly address = sampleContractAddress();
  state!: ContractState | StateValue | ChargedState;
  privateState!: ClaimGuardPrivateState;

  static async deploy(adminSecretKey: Uint8Array): Promise<ClaimGuardSimulator> {
    const sim = new ClaimGuardSimulator();
    const adminKey = pureCircuits.publicKeyOf(adminSecretKey);
    const r = await sim.contract.initialState(createConstructorContext(createPrivateState(adminSecretKey), COIN_PK), adminKey);
    sim.state = r.currentContractState.data;
    sim.privateState = r.currentPrivateState;
    return sim;
  }

  /** Act as a different wallet/user (admin, insurer A, insurer B, outsider). */
  as(secretKey: Uint8Array): this {
    this.privateState = createPrivateState(secretKey);
    return this;
  }

  ledger(): Ledger {
    return ledger(this.state as StateValue);
  }

  private ctx(circuitId: string) {
    return createCircuitContext<ClaimGuardPrivateState>({
      circuitId,
      contractAddress: this.address,
      coinPublicKeyOrZswapState: COIN_PK,
      contractState: this.state,
      privateState: this.privateState,
    });
  }

  private absorb(context: { callContext: { currentQueryContext: { state: ChargedState }; currentPrivateState?: ClaimGuardPrivateState } }) {
    this.state = context.callContext.currentQueryContext.state;
    if (context.callContext.currentPrivateState) this.privateState = context.callContext.currentPrivateState;
  }

  async registerInsurer(insurerKey: Uint8Array): Promise<void> {
    const r = await this.contract.impureCircuits.registerInsurer(this.ctx("registerInsurer"), insurerKey);
    this.absorb(r.context as never);
  }

  async submitClaim(claim: ClaimData): Promise<boolean> {
    this.privateState = { ...this.privateState, claim };
    const r = await this.contract.impureCircuits.submitClaim(this.ctx("submitClaim"));
    this.absorb(r.context as never);
    return r.result;
  }
}
