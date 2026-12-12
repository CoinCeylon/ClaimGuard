// SPDX-License-Identifier: Apache-2.0
// The pepper is a secret shared by registered insurers. It stops outsiders from
// guessing (vehicle, date) pairs and hashing them to probe the ledger.
// Demo: read from an env var. Real product: managed by the insurer consortium.

export function readPepper(env: Record<string, string | undefined>, name = "CLAIMGUARD_PEPPER"): string {
  const v = env[name] ?? env[`VITE_${name}`];
  if (!v || v.trim().length < 12) throw new Error(`${name} is missing or shorter than 12 characters. Copy .env.example to .env.`);
  if (new TextEncoder().encode(v).length > 32) throw new Error(`${name} must be at most 32 bytes`);
  return v;
}
