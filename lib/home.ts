import { SAMPLE_DATA } from '@/lib/constants';
import { accessCents, grossCents, loadShifts } from '@/lib/shifts';
import { supabase } from '@/lib/supabase';

export type PremiumShift = {
  id: string;
  title: string;
  /** ISO timestamps. */
  clockIn: string;
  clockOut: string;
  location: string | null;
  estimatedPayCents: number;
  /** Amount that unlocks for cash-out once the shift is completed. */
  accessibleCents: number;
};

export type PayoutAccount = { institutionName: string; mask: string };

export type HomeSummary = {
  firstName: string;
  /** Net earned so far this pay period. */
  earnedCents: number;
  /** Total eligible for access this period (employee_earnings.drawable_amount_cents). */
  eligibleCents: number;
  /** Already cashed out this period (employee_earnings.total_drawn_cents). */
  withdrawnCents: number;
  /** eligible − withdrawn, never negative. */
  availableCents: number;
  grossCents: number;
  hoursWorked: number;
  premiumShift: PremiumShift | null;
  payoutAccount: PayoutAccount | null;
};

/** Figma's sample values (Home 302:17), used only in development builds. */
const SAMPLE: Omit<HomeSummary, 'firstName'> = {
  earnedCents: 61230,
  eligibleCents: 42860,
  withdrawnCents: 17144,
  availableCents: 25716,
  grossCents: 61230,
  hoursWorked: 32.5,
  // The premium card always comes from the shifts table, never from a sample.
  premiumShift: null,
  payoutAccount: { institutionName: 'Example Bank', mask: '1234' },
};

const EMPTY: Omit<HomeSummary, 'firstName'> = {
  earnedCents: 0,
  eligibleCents: 0,
  withdrawnCents: 0,
  availableCents: 0,
  grossCents: 0,
  hoursWorked: 0,
  premiumShift: null,
  payoutAccount: null,
};

/**
 * Loads what Home and Cash-out show for the signed-in employee.
 *
 * Reads only: balances are derived from `employee_earnings`; nothing here moves money.
 * Premium-shift pay/location aren't in the schema yet, so the premium card is dev-sample only.
 */
export async function loadHomeSummary(userId: string): Promise<HomeSummary> {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('first_name')
    .eq('id', userId)
    .is('archived_at', null)
    .maybeSingle();
  if (profileError) throw new Error('home: profile load failed');
  const firstName = profile?.first_name ?? '';

  const { data: employee, error: employeeError } = await supabase
    .from('employees')
    .select('id')
    .eq('profile_id', userId)
    .is('archived_at', null)
    .maybeSingle();

  if (employeeError) throw new Error('home: employee load failed');

  let earnings: Omit<HomeSummary, 'firstName' | 'premiumShift' | 'payoutAccount'> | null = null;
  let payoutAccount: PayoutAccount | null = null;

  if (employee) {
    const { data: row, error: earningsError } = await supabase
      .from('employee_earnings')
      .select('net_earnings_cents, gross_earnings_cents, drawable_amount_cents, total_drawn_cents, hours_worked')
      .eq('employee_id', employee.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    // A failed read must never look like a $0.00 balance.
    if (earningsError) throw new Error('home: earnings load failed');
    if (row) {
      const eligibleCents = row.drawable_amount_cents ?? 0;
      const withdrawnCents = row.total_drawn_cents ?? 0;
      earnings = {
        earnedCents: row.net_earnings_cents ?? 0,
        grossCents: row.gross_earnings_cents ?? 0,
        eligibleCents,
        withdrawnCents,
        availableCents: Math.max(0, eligibleCents - withdrawnCents),
        hoursWorked: Number(row.hours_worked ?? 0),
      };
    }

    const { data: method, error: methodError } = await supabase
      .from('payment_methods')
      .select('institution_name, mask')
      .eq('employee_id', employee.id)
      .eq('is_default', true)
      .is('archived_at', null)
      .maybeSingle();
    if (methodError) throw new Error('home: payout account load failed');
    if (method?.mask) {
      payoutAccount = { institutionName: method.institution_name ?? 'Bank account', mask: method.mask };
    }
  }

  // Earliest open Premium Shift at the employee's employer, priced from their own hourly rate.
  let premiumShift: PremiumShift | null = null;
  if (employee) {
    try {
      const next = (await loadShifts(userId)).find((s) => s.status === 'open');
      if (next) {
        premiumShift = {
          id: next.id,
          title: next.title,
          clockIn: next.clockIn,
          clockOut: next.clockOut,
          location: next.location,
          estimatedPayCents: grossCents(next),
          accessibleCents: accessCents(next),
        };
      }
    } catch {
      // Shifts are secondary on Home; a failed load just hides the card.
    }
  }

  if (!earnings && SAMPLE_DATA) {
    return { firstName, ...SAMPLE, payoutAccount: payoutAccount ?? SAMPLE.payoutAccount, premiumShift };
  }
  return { firstName, ...EMPTY, ...earnings, payoutAccount, premiumShift };
}
