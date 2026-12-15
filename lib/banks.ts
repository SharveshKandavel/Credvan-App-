/*
 * Mock bank directory for the Transfer screens ("provider operations are represented, not
 * executed" in the Figma file). Plaid Link replaces both functions: it shows its own institution
 * search and account picker, and returns a token the server exchanges — the app never sees
 * account or routing numbers.
 */

export type Bank = { id: string; name: string; note: string };
export type BankAccount = { id: string; type: 'Checking' | 'Savings'; mask: string };

const BANKS: readonly Bank[] = [{ id: 'example-bank', name: 'Example Bank', note: 'Fictional institution' }];

const ACCOUNTS: Record<string, readonly BankAccount[]> = {
  'example-bank': [
    { id: 'chk-1234', type: 'Checking', mask: '1234' },
    { id: 'chk-5678', type: 'Checking', mask: '5678' },
  ],
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function searchBanks(query: string): Promise<Bank[]> {
  await wait(450);
  const q = query.trim().toLowerCase();
  return BANKS.filter((b) => q === '' || b.name.toLowerCase().includes(q));
}

export function findBank(id: string | undefined): Bank | undefined {
  return BANKS.find((b) => b.id === id);
}

export async function listAccounts(bankId: string): Promise<BankAccount[]> {
  await wait(700);
  return [...(ACCOUNTS[bankId] ?? [])];
}

/** Pretend the provider saved the choice. */
export async function confirmAccount(): Promise<void> {
  await wait(900);
}
