import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export type ClaimData = { vehicleNo: Uint8Array;
                          incidentDate: Uint8Array;
                          policeRef: Uint8Array;
                          pepper: Uint8Array
                        };

export type Witnesses<PS> = {
  secretKey(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  claimData(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, ClaimData];
  insurerPath(context: __compactRuntime.WitnessContext<Ledger, PS>,
              pk_0: Uint8Array): [PS, { leaf: Uint8Array,
                                        path: { sibling: { field: bigint },
                                                goes_left: boolean
                                              }[]
                                      }];
}

export type ImpureCircuits<PS> = {
  registerInsurer(context: __compactRuntime.CircuitContext<PS>,
                  insurerKey_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  submitClaim(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, boolean>>;
}

export type ProvableCircuits<PS> = {
  registerInsurer(context: __compactRuntime.CircuitContext<PS>,
                  insurerKey_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  submitClaim(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, boolean>>;
}

export type PureCircuits = {
  publicKeyOf(sk_0: Uint8Array): Uint8Array;
  fingerprintOf(cd_0: ClaimData): Uint8Array;
}

export type Circuits<PS> = {
  publicKeyOf(context: __compactRuntime.CircuitContext<PS>, sk_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  fingerprintOf(context: __compactRuntime.CircuitContext<PS>, cd_0: ClaimData): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  registerInsurer(context: __compactRuntime.CircuitContext<PS>,
                  insurerKey_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  submitClaim(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, boolean>>;
}

export type Ledger = {
  readonly admin: Uint8Array;
  insurers: {
    isFull(): boolean;
    checkRoot(rt_0: { field: bigint }): boolean;
    root(): __compactRuntime.MerkleTreeDigest;
    firstFree(): bigint;
    pathForLeaf(index_0: bigint, leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array>;
    findPathForLeaf(leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array> | undefined;
    history(): Iterator<__compactRuntime.MerkleTreeDigest>
  };
  claims: {
    isEmpty(): boolean;
    size(): bigint;
    member(elem_0: Uint8Array): boolean;
    [Symbol.iterator](): Iterator<Uint8Array>
  };
  readonly totalChecks: bigint;
  readonly duplicatesFound: bigint;
}

export declare class Contract<PS = any, W extends Witnesses<PS> = Witnesses<PS>> {
  witnesses: W;
  circuits: Circuits<PS>;
  impureCircuits: ImpureCircuits<PS>;
  provableCircuits: ProvableCircuits<PS>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<PS>,
               adminKey_0: Uint8Array): Promise<__compactRuntime.ConstructorResult<PS>>;
}

export declare function ledger(state: __compactRuntime.StateValue | __compactRuntime.ChargedState): Ledger;
export declare const pureCircuits: PureCircuits;
export declare const expectedVk: Record<string, string>;
export declare const circuitSignatures: __compactRuntime.CircuitSignatures;
export declare const declaredInterfaces: __compactRuntime.DeclaredInterfaces;
