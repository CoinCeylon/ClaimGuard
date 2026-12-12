// SPDX-License-Identifier: Apache-2.0
// Makes sure two insurers typing the same accident in slightly different ways
// ("cab 1234", "CAB-1234") produce the SAME fingerprint.

export type RawClaimInput = { vehicleNo: string; incidentDate: string; policeRef: string };
export type NormalizedClaim = { vehicleNo: string; incidentDate: string; policeRef: string };

const clean = (s: string) => s.trim().toUpperCase().replace(/[\s\-_/.]/g, "");

/** Accepts YYYY-MM-DD, YYYY/MM/DD, DD-MM-YYYY, DD/MM/YYYY or YYYYMMDD. Returns YYYYMMDD. */
export function normalizeDate(input: string): string {
  const s = input.trim();
  let y: string, m: string, d: string;
  let match: RegExpMatchArray | null;
  if ((match = s.match(/^(\d{4})[-/.]?(\d{1,2})[-/.]?(\d{1,2})$/))) [, y, m, d] = match;
  else if ((match = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) [, d, m, y] = match;
  else throw new Error(`Unrecognised date "${input}". Use YYYY-MM-DD.`);
  const mm = m.padStart(2, "0"), dd = d.padStart(2, "0");
  const date = new Date(`${y}-${mm}-${dd}T00:00:00Z`);
  if (isNaN(date.getTime()) || date.getUTCDate() !== Number(dd)) throw new Error(`Invalid date "${input}"`);
  return `${y}${mm}${dd}`;
}

export function normalizeClaimInput(raw: RawClaimInput): NormalizedClaim {
  const vehicleNo = clean(raw.vehicleNo);
  const policeRef = clean(raw.policeRef);
  if (!vehicleNo) throw new Error("Vehicle number is required");
  if (!policeRef) throw new Error("Police report reference is required");
  if (vehicleNo.length > 16) throw new Error("Vehicle number is too long (max 16 characters)");
  if (policeRef.length > 16) throw new Error("Police reference is too long (max 16 characters)");
  if (!/^[A-Z0-9]+$/.test(vehicleNo)) throw new Error("Vehicle number may contain only letters and digits");
  return { vehicleNo, incidentDate: normalizeDate(raw.incidentDate), policeRef };
}
