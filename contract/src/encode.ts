// SPDX-License-Identifier: Apache-2.0
// Turns normalized strings into the fixed-size byte fields the contract expects.
import type { ClaimData } from "./managed/claimguard/contract/index.js";

const enc = new TextEncoder();

/** Right-pads (with zeros) a string into exactly `size` bytes. Throws if too long. */
export function toFixedBytes(value: string, size: number): Uint8Array {
  const raw = enc.encode(value);
  if (raw.length > size) throw new Error(`"${value}" is longer than ${size} bytes`);
  const out = new Uint8Array(size);
  out.set(raw);
  return out;
}

/** Normalized fields (see api/normalizeClaimInput) + pepper -> ClaimData. */
export function toClaimData(input: { vehicleNo: string; incidentDate: string; policeRef: string }, pepper: string): ClaimData {
  return {
    vehicleNo: toFixedBytes(input.vehicleNo, 16),
    incidentDate: toFixedBytes(input.incidentDate, 8),
    policeRef: toFixedBytes(input.policeRef, 16),
    pepper: toFixedBytes(pepper, 32),
  };
}

export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
