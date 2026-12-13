// SPDX-License-Identifier: Apache-2.0
// Makes sure two insurers typing the same accident in slightly different ways
// ("cab 1234", "CAB-1234") produce the SAME fingerprint.

export type RawClaimInput = { vehicleNo: string; incidentDate: string; policeRef: string };
export type NormalizedClaim = { vehicleNo: string; incidentDate: string; policeRef: string };

// NFKC turns full-width characters (e.g. from some keyboards) into plain ASCII first.
const clean = (s: string) => s.normalize("NFKC").trim().toUpperCase().replace(/[\s\-_/.]/g, "");
const ASCII_ALNUM = /^[A-Z0-9]+$/;

/** Accepts YYYY-MM-DD, YYYY/MM/DD, DD-MM-YYYY, DD/MM/YYYY or YYYYMMDD. Returns YYYYMMDD. */
export function normalizeDate(input: string, today: Date = new Date()): string {
  const s = input.normalize("NFKC").trim();
  let y: string, m: string, d: string;
  let match: RegExpMatchArray | null;
  if ((match = s.match(/^(\d{4})[-/.]?(\d{1,2})[-/.]?(\d{1,2})$/))) [, y, m, d] = match;
  else if ((match = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) [, d, m, y] = match;
  else throw new Error(`Unrecognised date "${input}". Use YYYY-MM-DD.`);
  const mm = m.padStart(2, "0"), dd = d.padStart(2, "0");
  const date = new Date(`${y}-${mm}-${dd}T00:00:00Z`);
  if (isNaN(date.getTime()) || date.getUTCDate() !== Number(dd)) throw new Error(`Invalid date "${input}"`);
  const todayKey = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;
  if (`${y}${mm}${dd}` > todayKey) throw new Error("The incident date can't be in the future");
  if (Number(y) < 1990) throw new Error("The incident date looks too old");
  return `${y}${mm}${dd}`;
}

export function normalizeClaimInput(raw: RawClaimInput): NormalizedClaim {
  const vehicleNo = clean(raw.vehicleNo);
  const policeRef = clean(raw.policeRef);
  if (!vehicleNo) throw new Error("Vehicle number is required");
  if (!policeRef) throw new Error("Police report reference is required");
  if (vehicleNo.length > 16) throw new Error("Vehicle number is too long (max 16 characters)");
  if (policeRef.length > 16) throw new Error("Police reference is too long (max 16 characters)");
  if (!ASCII_ALNUM.test(vehicleNo)) throw new Error("Vehicle number may contain only English letters and digits");
  if (!ASCII_ALNUM.test(policeRef)) throw new Error("Police reference may contain only English letters and digits");
  return { vehicleNo, incidentDate: normalizeDate(raw.incidentDate), policeRef };
}

export type ClaimFieldErrors = Partial<Record<keyof RawClaimInput, string>>;

/** Field-by-field validation for the form. Empty fields only count as errors when `requireAll` is set. */
export function validateClaimInput(raw: RawClaimInput, requireAll = false): ClaimFieldErrors {
  const errors: ClaimFieldErrors = {};
  const v = clean(raw.vehicleNo), p = clean(raw.policeRef);
  if (!v) { if (requireAll) errors.vehicleNo = "Vehicle number is required"; }
  else if (!ASCII_ALNUM.test(v)) errors.vehicleNo = "Use English letters and digits only (spaces and dashes are fine)";
  else if (v.length > 16) errors.vehicleNo = "Too long (max 16 characters)";
  if (!raw.incidentDate.trim()) { if (requireAll) errors.incidentDate = "Incident date is required"; }
  else { try { normalizeDate(raw.incidentDate); } catch (e) { errors.incidentDate = (e as Error).message; } }
  if (!p) { if (requireAll) errors.policeRef = "Police report reference is required"; }
  else if (!ASCII_ALNUM.test(p)) errors.policeRef = "Use English letters and digits only (spaces, / and - are fine)";
  else if (p.length > 16) errors.policeRef = "Too long (max 16 characters)";
  return errors;
}
