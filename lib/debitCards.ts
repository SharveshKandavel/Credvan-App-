import { useSyncExternalStore } from 'react';

/** What the app keeps about a saved debit card: display fields only, never the number or CVC. */
export type SavedCard = {
  brand: CardBrand;
  last4: string;
  expMonth: number;
  /** Four-digit year. */
  expYear: number;
};

export type CardBrand = 'Visa' | 'Mastercard' | 'Amex' | 'Discover' | 'Card';

/*
 * In-memory for now (the Transfer screens are built against mock providers). With Stripe wired in
 * this becomes the customer's payment method: Stripe's own card fields collect the number, so it
 * never reaches app code, and only brand / last4 / expiry come back for display.
 */
let current: SavedCard | null = null;
const listeners = new Set<() => void>();

export function setDebitCard(card: SavedCard | null): void {
  current = card;
  listeners.forEach((notify) => notify());
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};

export function useDebitCard(): SavedCard | null {
  return useSyncExternalStore(subscribe, () => current);
}

export const digitsOnly = (text: string) => text.replace(/\D/g, '');

export function detectBrand(number: string): CardBrand {
  const d = digitsOnly(number);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'Amex';
  if (/^6(011|5)/.test(d)) return 'Discover';
  return 'Card';
}

/** "4242424242424242" → "4242 4242 4242 4242" (Amex 4-6-5). */
export function formatCardNumber(input: string): string {
  const d = digitsOnly(input).slice(0, 16);
  if (detectBrand(d) === 'Amex') {
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(' ');
  }
  return d.replace(/(.{4})/g, '$1 ').trim();
}

/** Progressive "MM/YYYY" entry: "0" → "0", "03" → "03/", "032031" → "03/2031". */
export function formatExpiry(input: string): string {
  let d = digitsOnly(input).slice(0, 6);
  if (d.length === 1 && Number(d) > 1) d = `0${d}`;
  return d.length >= 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

function luhn(number: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = number.length - 1; i >= 0; i -= 1) {
    let n = Number(number[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export type CardDraft = { number: string; expiry: string; cvc: string; zip: string };

/** The Figma states: incomplete / valid / invalid / expired / unsupported. */
export type CardCheck = 'incomplete' | 'valid' | 'invalid' | 'expired' | 'unsupported';

export function parseExpiry(expiry: string): { month: number; year: number } | null {
  const d = digitsOnly(expiry);
  if (d.length !== 4 && d.length !== 6) return null;
  const month = Number(d.slice(0, 2));
  const rawYear = Number(d.slice(2));
  const year = d.length === 4 ? 2000 + rawYear : rawYear;
  return { month, year };
}

/**
 * Checks a card the way the form needs to: nothing is flagged until every field is filled, then
 * the first problem wins. "Unsupported" (Amex) is a mock rule — real eligibility for push-to-debit
 * is decided by the payment provider.
 */
export function checkCard(draft: CardDraft, now: Date = new Date()): CardCheck {
  const number = digitsOnly(draft.number);
  const brand = detectBrand(number);
  const cvcLength = brand === 'Amex' ? 4 : 3;
  const expiry = parseExpiry(draft.expiry);

  const complete =
    number.length >= (brand === 'Amex' ? 15 : 16) &&
    expiry !== null &&
    digitsOnly(draft.cvc).length === cvcLength &&
    digitsOnly(draft.zip).length === 5;
  if (!complete || !expiry) return 'incomplete';

  if (!luhn(number) || expiry.month < 1 || expiry.month > 12) return 'invalid';
  const endOfExpiryMonth = new Date(expiry.year, expiry.month, 0, 23, 59, 59);
  if (endOfExpiryMonth < now) return 'expired';
  if (brand === 'Amex') return 'unsupported';
  return 'valid';
}

export const CARD_MESSAGES: Record<'invalid' | 'expired' | 'unsupported', string> = {
  invalid: 'Check your card details and try again.',
  expired: 'This card has expired. Enter a current debit card.',
  unsupported: 'This card isn’t eligible for cash-outs. Try another debit card.',
};

/** Reduces a validated draft to the display fields we keep. */
export function toSavedCard(draft: CardDraft): SavedCard | null {
  const expiry = parseExpiry(draft.expiry);
  const number = digitsOnly(draft.number);
  if (!expiry) return null;
  return { brand: detectBrand(number), last4: number.slice(-4), expMonth: expiry.month, expYear: expiry.year };
}

/** "03/2031" */
export function formatSavedExpiry(card: SavedCard): string {
  return `${card.expMonth.toString().padStart(2, '0')}/${card.expYear}`;
}

/** Pretend the provider tokenized and saved the card. */
export async function saveCardWithProvider(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 900));
}
