import { clearUserState } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

/** Reasons offered on "Close account — Before you go" (Figma 361:166). Stored as the key. */
export const CLOSE_REASONS = [
  { key: 'employer_unsupported', label: 'My employer isn’t supported' },
  { key: 'bank_unsupported', label: 'My bank isn’t supported' },
  { key: 'amount_insufficient', label: 'The amount available doesn’t meet my needs' },
  { key: 'no_longer_use', label: 'I no longer use Credvan' },
  { key: 'app_issue', label: 'I had an issue with the app' },
  { key: 'support_issue', label: 'I couldn’t get the support I needed' },
  { key: 'other', label: 'Other' },
  { key: 'prefer_not_to_say', label: 'Prefer not to say' },
] as const;

export type CloseReason = (typeof CLOSE_REASONS)[number]['key'];

export function isCloseReason(value: unknown): value is CloseReason {
  return CLOSE_REASONS.some((r) => r.key === value);
}

/** Things that must be finished before an account can close (decided by the database). */
export type CloseBlocker = 'open_transfer' | 'unsettled_earnings' | 'upcoming_shift';

export const BLOCKER_COPY: Record<CloseBlocker, string> = {
  open_transfer: 'You have a cash-out in progress. Wait for it to finish, then try again.',
  unsettled_earnings:
    'Earnings you’ve cashed out this pay period haven’t been settled with payroll yet. Try again after payday.',
  upcoming_shift: 'You have a booked shift coming up. Complete it first, or contact support to cancel it.',
};

export type CloseResult = { status: 'closed' } | { status: 'blocked'; blockers: CloseBlocker[] };

export class AccountFailure extends Error {}

const BLOCKERS: readonly string[] = ['open_transfer', 'unsettled_earnings', 'upcoming_shift'];

/**
 * Closes the signed-in user's account. The database function archives their records (nothing the
 * law requires us to keep is deleted), locks the login and ends every session — or reports what
 * is still in flight. On success the local session is cleared too.
 */
export async function closeAccount(reason: CloseReason): Promise<CloseResult> {
  const { data, error } = await supabase.rpc('close_account', { p_reason: reason });
  if (error) {
    throw new AccountFailure('We couldn’t close your account. Nothing has changed — try again in a moment.');
  }

  const result = data as { status?: unknown; reasons?: unknown } | null;
  if (result?.status === 'closed') return { status: 'closed' };
  if (result?.status === 'blocked' && Array.isArray(result.reasons)) {
    const blockers = result.reasons.filter((r): r is CloseBlocker => typeof r === 'string' && BLOCKERS.includes(r));
    return { status: 'blocked', blockers };
  }
  throw new AccountFailure('We couldn’t close your account. Nothing has changed — try again in a moment.');
}

/**
 * Clears this device's session after the server closed the account. Call it after navigating to
 * "Account closed" — signing out first would bounce the signed-in area to the welcome screen.
 */
export async function finishAccountClosure(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' });
  clearUserState();
}
