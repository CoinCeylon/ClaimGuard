// SPDX-License-Identifier: Apache-2.0
// P062: turn raw SDK / contract errors into messages a claims officer understands.
export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  const rules: [RegExp, string][] = [
    [/not registered/i, "Your insurer is not registered with ClaimGuard yet. Ask the consortium admin to register your key."],
    [/Only admin/i, "Only the consortium admin can register insurers."],
    [/reject|denied|declined/i, "The transaction was rejected in the wallet."],
    [/dust|insufficient|balance/i, "Not enough DUST to pay the fee. Wait for DUST to generate or top up tNIGHT."],
    [/6300|proof server|ECONNREFUSED|Failed to fetch/i, "Can't reach the proof server. Start it with Docker on port 6300."],
    [/network|timeout|indexer/i, "Network problem talking to Midnight. Check your connection and try again."],
    [/No Midnight wallet/i, "No Midnight wallet found. Install Lace and enable Midnight."],
  ];
  for (const [re, text] of rules) if (re.test(msg)) return text;
  return msg;
}
