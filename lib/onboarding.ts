/**
 * Pure helpers for the employee onboarding flow (create account → verify → employer match).
 * No PII is logged here; masking happens before anything reaches the UI copy.
 */

export type VerificationMethod = 'email' | 'phone';

export type SignupDetails = {
  firstName: string;
  lastName: string;
  email: string;
  /** Digits only, US 10-digit number. */
  phone: string;
  employeeId: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MASK = '•';

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

/** Strip formatting and a leading US country code. */
export function normalizeUsPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

export function isValidUsPhone(input: string): boolean {
  return normalizeUsPhone(input).length === 10;
}

/** Policy copy from Figma: ≥12 chars, upper, lower, number, special — one entry per rule. */
export const PASSWORD_RULES = [
  { key: 'length', label: 'At least 12 characters', test: (pw: string) => pw.length >= 12 },
  { key: 'upper', label: 'One uppercase letter', test: (pw: string) => /[A-Z]/.test(pw) },
  { key: 'lower', label: 'One lowercase letter', test: (pw: string) => /[a-z]/.test(pw) },
  { key: 'number', label: 'One number', test: (pw: string) => /\d/.test(pw) },
  { key: 'special', label: 'One special character', test: (pw: string) => /[^A-Za-z0-9]/.test(pw) },
] as const;

export function isValidPassword(pw: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(pw));
}

/*
 * Inline error copy: say what is wrong and how to fix it, with an example where the
 * format is not obvious. Each returns undefined when the value is acceptable.
 */
export function requiredError(value: string, fieldName: string): string | undefined {
  return value.trim() === '' ? `Enter your ${fieldName}.` : undefined;
}

export function emailError(email: string): string | undefined {
  if (email.trim() === '') return 'Enter your email address.';
  return isValidEmail(email) ? undefined : 'Enter a valid email address, like name@example.com.';
}

export function phoneError(phone: string): string | undefined {
  if (phone.trim() === '') return 'Enter your mobile number.';
  return isValidUsPhone(phone)
    ? undefined
    : 'Enter a valid 10-digit US mobile number, like (555) 123-4567.';
}

export function passwordError(pw: string): string | undefined {
  if (pw === '') return 'Create a password.';
  return isValidPassword(pw) ? undefined : 'Your password doesn’t meet all the requirements yet.';
}

/** "emmanuel@gmail.com" → "e•••••••@gmail.com" (Figma uses a fixed 7-dot mask). */
export function maskEmail(email: string): string {
  const [local = '', domain = ''] = email.trim().split('@');
  return `${local.slice(0, 1)}${MASK.repeat(7)}@${domain}`;
}

export function phoneLast4(phone: string): string {
  return normalizeUsPhone(phone).slice(-4);
}

/** "7045551234" → "••• ••• 1234" */
export function maskPhone(phone: string): string {
  return `${MASK.repeat(3)} ${MASK.repeat(3)} ${phoneLast4(phone)}`;
}

/** Progressive US formatting while typing: "70455" → "(704) 55", "7045551234" → "(704) 555-1234". */
export function formatUsPhoneInput(input: string): string {
  const d = normalizeUsPhone(input).slice(0, 10);
  if (d.length <= 3) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/** "7045551234" → "(704) 555-1234" */
export function formatUsPhone(phone: string): string {
  const d = normalizeUsPhone(phone);
  if (d.length !== 10) return phone;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export type EmployerMatch = { matched: true; employerName: string } | { matched: false };

/*
 * Employer matching is not wired yet: it must run server-side (an Edge Function that matches
 * the verified user to an `employees` row of a participating employer). Until then every
 * new account lands on "Employer not found".
 */
export async function matchEmployer(_details: SignupDetails): Promise<EmployerMatch> {
  // TODO(backend): call the matching Edge Function.
  return { matched: false };
}
