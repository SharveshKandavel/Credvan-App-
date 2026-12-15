/**
 * How sign-up emails confirm an address.
 * - 'link': Supabase's default "Confirm signup" email (a link). Used while the project is on
 *   Supabase's built-in email sender, whose templates can't be edited.
 * - 'code': 6-digit code screens from Figma. Switch to this once custom SMTP is set up and the
 *   "Confirm signup" template includes {{ .Token }}.
 */
export const EMAIL_CONFIRMATION: 'link' | 'code' = 'link';

/**
 * Development-only stand-ins so Home and Cash-out can be reviewed before the backend exists.
 * Both are always false in release builds.
 * - SAMPLE_DATA: show Figma's sample earnings, premium shift and bank when the account has none.
 * - SIMULATE_CASH_OUT: resolve "Confirm cash out" locally instead of calling the (not yet
 *   deployed) `request-cash-out` Edge Function. No money moves either way — it is server-side only.
 */
export const SAMPLE_DATA = __DEV__;
export const SIMULATE_CASH_OUT = __DEV__;

/**
 * Development-only: cancel a booked shift locally (no server call) so the flow can be reviewed
 * before the `cancel_shift` database function exists. Always false in release builds.
 */
export const SIMULATE_SHIFT_CANCEL = __DEV__;

/**
 * Development-only: pretend feedback and support-chat messages were delivered, so those screens
 * can be reviewed before their backend exists. Always false in release builds.
 */
export const SIMULATE_FEEDBACK = __DEV__;
export const SIMULATE_SUPPORT_CHAT = __DEV__;

/** Where "Email support" goes. Optional: the option is hidden until this is set (public by design). */
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? '';
