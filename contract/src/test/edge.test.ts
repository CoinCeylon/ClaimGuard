import { describe, it, expect } from "vitest";
import { ClaimGuardSimulator } from "./simulator.js";
import { pureCircuits } from "../managed/claimguard/contract/index.js";
import { toClaimData } from "../encode.js";
const key = (n: number) => { const k = new Uint8Array(32); k[31] = n; return k; };
const claim = toClaimData({ vehicleNo: "CAB1234", incidentDate: "20261128", policeRef: "KDY20260451" }, "pepper-123456");

describe("edge cases", () => {
  it("registering the same insurer twice does not break checks", async () => {
    const sim = await ClaimGuardSimulator.deploy(key(1));
    await sim.as(key(1)).registerInsurer(pureCircuits.publicKeyOf(key(2)));
    await sim.as(key(1)).registerInsurer(pureCircuits.publicKeyOf(key(2)));
    expect(await sim.as(key(2)).submitClaim(claim)).toBe(false);
  });
  it("an insurer registered AFTER others filed can still detect their duplicates", async () => {
    const sim = await ClaimGuardSimulator.deploy(key(1));
    await sim.as(key(1)).registerInsurer(pureCircuits.publicKeyOf(key(2)));
    await sim.as(key(2)).submitClaim(claim);
    await sim.as(key(1)).registerInsurer(pureCircuits.publicKeyOf(key(3)));
    expect(await sim.as(key(3)).submitClaim(claim)).toBe(true);
  });
  it("the admin is not automatically an insurer", async () => {
    const sim = await ClaimGuardSimulator.deploy(key(1));
    await expect(sim.as(key(1)).submitClaim(claim)).rejects.toThrow(/not registered/i);
  });
});
