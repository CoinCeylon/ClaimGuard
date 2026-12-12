// SPDX-License-Identifier: Apache-2.0
import { describe, it, expect, beforeEach } from "vitest";
import { ClaimGuardSimulator } from "./simulator.js";
import { pureCircuits } from "../managed/claimguard/contract/index.js";
import { toClaimData, toHex } from "../encode.js";

const key = (n: number) => { const k = new Uint8Array(32); k[31] = n; return k; };
const ADMIN = key(1), INSURER_A = key(2), INSURER_B = key(3), OUTSIDER = key(9);
const PEPPER = "test-pepper-not-secret";

const accident = toClaimData({ vehicleNo: "CAB1234", incidentDate: "20261201", policeRef: "KDY2026123" }, PEPPER);
const otherAccident = toClaimData({ vehicleNo: "CAB1234", incidentDate: "20261202", policeRef: "KDY2026123" }, PEPPER);

describe("ClaimGuard contract", () => {
  let sim: ClaimGuardSimulator;

  beforeEach(async () => {
    sim = await ClaimGuardSimulator.deploy(ADMIN);
    await sim.as(ADMIN).registerInsurer(pureCircuits.publicKeyOf(INSURER_A));
    await sim.as(ADMIN).registerInsurer(pureCircuits.publicKeyOf(INSURER_B));
  });

  it("stores the admin key hash at deployment", () => {
    expect(toHex(sim.ledger().admin)).toBe(toHex(pureCircuits.publicKeyOf(ADMIN)));
  });

  // P039
  it("a new claim returns false (not a duplicate)", async () => {
    expect(await sim.as(INSURER_A).submitClaim(accident)).toBe(false);
    expect(sim.ledger().claims.size()).toBe(1n);
  });

  // P040
  it("the same claim from another insurer returns true", async () => {
    await sim.as(INSURER_A).submitClaim(accident);
    expect(await sim.as(INSURER_B).submitClaim(accident)).toBe(true);
    expect(sim.ledger().duplicatesFound).toBe(1n);
    expect(sim.ledger().totalChecks).toBe(2n);
  });

  // P041
  it("claims differing in one field both return false", async () => {
    expect(await sim.as(INSURER_A).submitClaim(accident)).toBe(false);
    expect(await sim.as(INSURER_B).submitClaim(otherAccident)).toBe(false);
    expect(sim.ledger().claims.size()).toBe(2n);
  });

  // P042
  it("rejects an unregistered insurer", async () => {
    await expect(sim.as(OUTSIDER).submitClaim(accident)).rejects.toThrow(/not registered/i);
  });

  // P043
  it("a non-admin cannot register an insurer", async () => {
    await expect(sim.as(INSURER_A).registerInsurer(pureCircuits.publicKeyOf(OUTSIDER)))
      .rejects.toThrow(/Only admin/);
  });

  it("a different pepper gives a different fingerprint", () => {
    const a = pureCircuits.fingerprintOf(accident);
    const b = pureCircuits.fingerprintOf(toClaimData({ vehicleNo: "CAB1234", incidentDate: "20261201", policeRef: "KDY2026123" }, "another-pepper"));
    expect(toHex(a)).not.toBe(toHex(b));
  });

  it("only the fingerprint is stored on-chain, never raw fields", async () => {
    await sim.as(INSURER_A).submitClaim(accident);
    const stored = [...sim.ledger().claims].map(toHex);
    expect(stored).toEqual([toHex(pureCircuits.fingerprintOf(accident))]);
  });
});
