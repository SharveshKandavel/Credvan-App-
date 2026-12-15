/**
 * Money is integer cents everywhere. These helpers format at the display edge only —
 * no floating-point math is ever done on amounts.
 */

const withCommas = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** 25716 → "$257.16", 100 → "$1.00", -599 → "-$5.99" */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(cents));
  const dollars = Math.trunc(abs / 100);
  const rest = (abs % 100).toString().padStart(2, '0');
  return `${sign}$${withCommas(dollars)}.${rest}`;
}

/** 12600 → "$126" (rounded to whole dollars, for compact badges). */
export function formatWholeDollars(cents: number): string {
  const rounded = Math.trunc((Math.abs(cents) + 50) / 100);
  return `${cents < 0 ? '-' : ''}$${withCommas(rounded)}`;
}

/**
 * Cents from digits typed into an amount field (ATM-style entry: "15000" → 15000 = $150.00).
 * Caps at `maxCents` so the field can never hold more than the user can withdraw.
 */
export function centsFromDigits(input: string, maxCents: number): number {
  const digits = input.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
  if (digits === '') return 0;
  return Math.min(Number(digits), maxCents);
}

/** Whole-number percentage of `part` in `whole`, using integer math. 0 when `whole` is 0. */
export function percentOf(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((part * 100) / whole)));
}
