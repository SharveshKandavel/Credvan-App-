import { SIMULATE_CASH_OUT } from '@/lib/constants';
import { addBusinessDays, formatShortDate } from '@/lib/format';
import { supabase } from '@/lib/supabase';

export type CashOutMethod = 'standard' | 'express';

/*
 * Pricing and timing shown on the timing/confirm screens. These are display copies only:
 * the server recomputes the fee and arrival from the method, so the client can't set a price.
 */
export const EXPRESS_FEE_CENTS = 599;
/** Product assumption, to confirm with payments: ACH lands in 2 business days. */
const STANDARD_BUSINESS_DAYS = 2;

export const METHOD_LABEL: Record<CashOutMethod, string> = {
  standard: 'Standard',
  express: 'Express',
};

export function feeCents(method: CashOutMethod): number {
  return method === 'express' ? EXPRESS_FEE_CENTS : 0;
}

/** "Mon, Oct 5" for Standard, "Within minutes" for Express. */
export function estimatedArrival(method: CashOutMethod, now: Date = new Date()): string {
  return method === 'express'
    ? 'Within minutes'
    : formatShortDate(addBusinessDays(now, STANDARD_BUSINESS_DAYS));
}

/** One key per confirmation attempt, so a retry after a dropped connection can't pay twice. */
export function newIdempotencyKey(): string {
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${hex()}${hex()}-${hex()}-${hex()}-${hex()}-${hex()}${hex()}${hex()}`;
}

export class CashOutFailure extends Error {}

type CashOutRequest = {
  amountCents: number;
  method: CashOutMethod;
  idempotencyKey: string;
};

/**
 * Asks the server to start a cash-out. Money movement, the advance state machine and the
 * ledger entries all live in the `request-cash-out` Edge Function — the app only sends intent.
 */
export async function requestCashOut({ amountCents, method, idempotencyKey }: CashOutRequest): Promise<void> {
  if (SIMULATE_CASH_OUT) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return;
  }
  const { error } = await supabase.functions.invoke('request-cash-out', {
    body: { amount_cents: amountCents, method, idempotency_key: idempotencyKey },
  });
  if (error) {
    throw new CashOutFailure('We couldn’t start your transfer. You haven’t been charged. Try again.');
  }
}
