// SPDX-License-Identifier: Apache-2.0
// Keeps the SIMULATOR demo alive across page reloads by saving the list of actions
// (registrations and checks) and replaying them through the real contract on load.
// Stores only fictional demo data, in this browser only.
import type { RawClaimInput } from "../../api/src/normalize";

export type DemoOp =
  | { t: "register"; insurerId: string }
  | { t: "check"; insurerId: string; form: RawClaimInput; claimId?: string; at: string };

export const DEMO_KEY = "claimguard-demo-v1";
const KEY = DEMO_KEY;

export function loadOps(): DemoOp[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DemoOp[]) : [];
  } catch {
    return [];
  }
}

export function saveOps(ops: DemoOp[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(ops)); } catch { /* storage unavailable: demo still works, just not across reloads */ }
}

export function clearOps(): void {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
