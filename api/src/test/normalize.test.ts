import { describe, it, expect } from "vitest";
import { normalizeClaimInput, normalizeDate } from "../normalize.js";
import { readPepper } from "../pepper.js";

const base = { incidentDate: "2026-12-01", policeRef: "KDY/2026/123" };

describe("normalizeClaimInput (P044)", () => {
  it("'cab 1234', 'CAB-1234' and 'CAB1234' give the same output", () => {
    const outs = ["cab 1234", "CAB-1234", "CAB1234", "  Cab 1234 "].map((v) => normalizeClaimInput({ ...base, vehicleNo: v }));
    for (const o of outs) expect(o).toEqual(outs[0]);
    expect(outs[0].vehicleNo).toBe("CAB1234");
  });
  it("normalizes the police reference", () => {
    expect(normalizeClaimInput({ ...base, vehicleNo: "CAB1234", policeRef: " kdy-2026 123 " }).policeRef).toBe("KDY2026123");
  });
  it("accepts several date formats", () => {
    for (const d of ["2026-12-01", "2026/12/01", "20261201", "01/12/2026", "1-12-2026"]) expect(normalizeDate(d)).toBe("20261201");
  });
  it("rejects impossible dates and empty fields", () => {
    expect(() => normalizeDate("2026-02-30")).toThrow();
    expect(() => normalizeClaimInput({ ...base, vehicleNo: "  " })).toThrow(/required/);
  });
});

describe("readPepper (P045)", () => {
  it("reads from env and validates", () => {
    expect(readPepper({ CLAIMGUARD_PEPPER: "demo-pepper-123" })).toBe("demo-pepper-123");
    expect(() => readPepper({})).toThrow(/missing/);
  });
});
