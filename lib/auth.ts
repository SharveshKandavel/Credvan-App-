import { AuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

import { setDebitCard } from '@/lib/debitCards';
import { setLinkedBank } from '@/lib/linkedBank';
import { supabase } from '@/lib/supabase';
import type { SignupDetails } from '@/lib/onboarding';

/** A failure the UI can show as-is, already worded for the user. */
export class AuthFailure extends Error {}

/** Map Supabase auth errors to user-facing copy. Never surface raw messages or PII. */
function toFailure(error: unknown, fallback: string): AuthFailure {
  // fetch itself failed (offline, timeout): say so, since retrying the same thing is the fix.
  if (isAuthRetryableFetchError(error)) {
    return new AuthFailure('No internet connection. Check your connection and try again.');
  }
  if (error instanceof AuthError) {
    switch (error.code) {
      case 'invalid_credentials':
        return new AuthFailure('Email or password is incorrect. Check them and try again, or reset your password.');
      case 'email_not_confirmed':
        return new AuthFailure('Confirm your email first. Check your inbox for the code we sent.');
      case 'user_already_exists':
      case 'email_exists':
        return new AuthFailure('An account with this email already exists. Sign in instead.');
      case 'weak_password':
        return new AuthFailure('Choose a stronger password with at least 12 characters.');
      case 'otp_expired':
        return new AuthFailure('That code has expired. Request a new one.');
      case 'over_email_send_rate_limit':
      case 'over_request_rate_limit':
      case 'over_sms_send_rate_limit':
        return new AuthFailure('Too many attempts. Wait a minute, then try again.');
      case 'sms_send_failed':
      case 'phone_provider_disabled':
        return new AuthFailure('We can’t send text messages right now. Use your email instead.');
      default:
        break;
    }
    if (error.status === 403 || /token/i.test(error.message)) {
      return new AuthFailure('That code didn’t work. Check it and try again.');
    }
  }
  return new AuthFailure(fallback);
}

/**
 * Create the auth user. Supabase emails a 6-digit code (the "Confirm signup" template
 * must include {{ .Token }}). The profiles row is created by the on_auth_user_created trigger
 * from this metadata — profile data only, never used for authorization.
 */
export async function signUp(details: SignupDetails, password: string): Promise<void> {
  const { data, error } = await supabase.auth.signUp({
    email: details.email.trim().toLowerCase(),
    password,
    options: {
      data: {
        first_name: details.firstName,
        last_name: details.lastName,
        phone: details.phone,
        payroll_employee_id: details.employeeId,
      },
    },
  });
  if (error) throw toFailure(error, 'We couldn’t create your account. Try again in a moment.');
  // An already-registered email still "succeeds" (so emails can't be probed) but sends nothing;
  // Supabase marks it by returning a user with no identities.
  if (data.user && data.user.identities?.length === 0) {
    throw new AuthFailure('An account with this email already exists. Sign in instead.');
  }
}

export async function resendSignupCode(email: string): Promise<void> {
  const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim().toLowerCase() });
  if (error) throw toFailure(error, 'We couldn’t send a new code. Try again in a moment.');
}

/** Confirms the email and signs the user in. */
export async function verifySignupCode(email: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token,
    type: 'email',
  });
  if (error) throw toFailure(error, 'That code didn’t work. Check it and try again.');
}

export async function signInWithPassword(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw toFailure(error, 'We couldn’t sign you in. Try again in a moment.');
}

/** Phone numbers are stored as US 10-digit strings; Supabase wants E.164. */
const toE164 = (usDigits: string) => `+1${usDigits}`;

/** Texts a sign-in code to an existing account's phone (needs an SMS provider in Supabase). */
export async function sendPhoneSignInCode(usDigits: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    phone: toE164(usDigits),
    options: { shouldCreateUser: false },
  });
  if (error) throw toFailure(error, 'We couldn’t send a code. Try again in a moment.');
}

export async function verifyPhoneSignInCode(usDigits: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({ phone: toE164(usDigits), token, type: 'sms' });
  if (error) throw toFailure(error, 'That code didn’t work. Check it and try again.');
}

/**
 * Emails a 6-digit reset code (the "Reset password" template must include {{ .Token }}).
 * Rate-limit errors surface; anything else is swallowed so the response never reveals
 * whether an account exists for the address.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
  if (error?.code === 'over_email_send_rate_limit' || error?.code === 'over_request_rate_limit') {
    throw toFailure(error, 'We couldn’t send a code. Try again in a moment.');
  }
}

/** Verifying a recovery code signs the user in, so the next step can call completePasswordReset. */
export async function verifyPasswordResetCode(email: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token,
    type: 'recovery',
  });
  if (error) throw toFailure(error, 'That code didn’t work. Check it and try again.');
}

/** Sets the new password, then ends the recovery session so the user signs in fresh. */
export async function completePasswordReset(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw toFailure(error, 'We couldn’t update your password. Try again in a moment.');
  await supabase.auth.signOut();
}

/**
 * Re-verifies the signed-in user before a sensitive change by emailing a fresh 6-digit code
 * (needs {{ .Token }} in the "Magic Link" template, like the other code flows).
 */
export async function sendIdentityCode(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: false },
  });
  if (error) throw toFailure(error, 'We couldn’t send a code. Try again in a moment.');
}

export async function verifyIdentityCode(email: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token,
    type: 'email',
  });
  if (error) throw toFailure(error, 'That code didn’t work. Check it and try again.');
}

/** Starts a phone change: Supabase texts a code to the new number (needs an SMS provider). */
export async function requestPhoneChange(usDigits: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ phone: toE164(usDigits) });
  if (error) throw toFailure(error, 'We couldn’t send a code. Try again in a moment.');
}

/** Confirms the new number, then mirrors it onto the user's profile row. */
export async function confirmPhoneChange(usDigits: string, token: string): Promise<void> {
  const { data, error } = await supabase.auth.verifyOtp({
    phone: toE164(usDigits),
    token,
    type: 'phone_change',
  });
  if (error) throw toFailure(error, 'That code didn’t work. Check it and try again.');
  const userId = data.user?.id;
  if (!userId) throw new AuthFailure('We couldn’t save your new number. Try again.');
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ phone: usDigits })
    .eq('id', userId);
  if (profileError) throw new AuthFailure('Your number was verified but we couldn’t save it. Try again.');
}

/**
 * Re-verifies the signed-in user by texting a code to their current phone (when the auth user has
 * one). Needs an SMS provider in Supabase, like the other phone flows.
 */
export async function sendCurrentPhoneCode(authPhone: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    phone: `+${authPhone.replace(/^\+/, '')}`,
    options: { shouldCreateUser: false },
  });
  if (error) throw toFailure(error, 'We couldn’t send a code. Try again in a moment.');
}

export async function verifyCurrentPhoneCode(authPhone: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    phone: `+${authPhone.replace(/^\+/, '')}`,
    token,
    type: 'sms',
  });
  if (error) throw toFailure(error, 'That code didn’t work. Check it and try again.');
}

/** Starts an email change: Supabase emails a code to the new address (needs {{ .Token }} in the template). */
export async function requestEmailChange(newEmail: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ email: newEmail.trim().toLowerCase() });
  if (error) throw toFailure(error, 'We couldn’t send a code. Try again in a moment.');
}

/** Confirms the new address, then signs every other device out so a stolen session can't linger. */
export async function confirmEmailChange(newEmail: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email: newEmail.trim().toLowerCase(),
    token,
    type: 'email_change',
  });
  if (error) throw toFailure(error, 'That code didn’t work. Check it and try again.');
  await supabase.auth.signOut({ scope: 'others' });
}

/** Forget everything kept in memory for the signed-in user (linked bank, saved card). */
export function clearUserState(): void {
  setLinkedBank(null);
  setDebitCard(null);
}

export async function signOut(): Promise<void> {
  try {
    await supabase.auth.signOut();
  } finally {
    // Even if the network call fails, never leave the previous user's bank/card in memory.
    clearUserState();
  }
}
