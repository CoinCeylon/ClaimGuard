// SPDX-License-Identifier: Apache-2.0
// DEMO identities for the simulator only. Fictional companies.
// In "midnight" mode each insurer's secret key is generated and kept in its own
// browser's private state; it is never hard-coded.
import { pureCircuits } from "../../../contract/src/managed/claimguard/contract/index.js";

const demoKey = (label: string) => {
  const k = new Uint8Array(32);
  new TextEncoder().encodeInto(`claimguard-demo:${label}`, k);
  return k;
};

const make = (id: string, name: string) => {
  const secretKey = demoKey(id);
  return { id, name, secretKey, publicKey: pureCircuits.publicKeyOf(secretKey) };
};

export const ADMIN = make("admin", "Consortium Admin");
export const INSURERS = [make("ceylon-shield", "Ceylon Shield"), make("island-mutual", "Island Mutual"), make("lanka-secure", "Lanka Secure")];
