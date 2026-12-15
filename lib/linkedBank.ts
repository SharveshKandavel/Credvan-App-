import { useSyncExternalStore } from 'react';

/** The bank account chosen in the Transfer flow (what cash-outs are sent to). */
export type LinkedBank = {
  institutionName: string;
  accountType: 'Checking' | 'Savings';
  /** Last four digits only — full account numbers are never stored in the app. */
  mask: string;
};

/*
 * In-memory for now: the Transfer screens are built against mock providers, so a bank linked
 * here lasts until the app restarts. When Plaid Link is wired in, this becomes a `payment_methods`
 * row written by the server and this store goes away.
 */
let current: LinkedBank | null = null;
const listeners = new Set<() => void>();

export function setLinkedBank(bank: LinkedBank | null): void {
  current = bank;
  listeners.forEach((notify) => notify());
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};

export function useLinkedBank(): LinkedBank | null {
  return useSyncExternalStore(subscribe, () => current);
}
