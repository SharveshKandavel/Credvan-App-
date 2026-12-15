import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { SignupDetails, VerificationMethod } from '@/lib/onboarding';

const EMPTY: SignupDetails = { firstName: '', lastName: '', email: '', phone: '', employeeId: '' };

type SignupDraft = {
  details: SignupDetails;
  setDetails: (next: SignupDetails) => void;
  method: VerificationMethod;
  setMethod: (m: VerificationMethod) => void;
};

const SignupDraftContext = createContext<SignupDraft | null>(null);

/**
 * In-memory signup details shared across create account → verify → account setup.
 * Never persisted; the password is deliberately not part of the draft.
 */
export function SignupDraftProvider({ children }: { children: ReactNode }) {
  const [details, setDetails] = useState<SignupDetails>(EMPTY);
  const [method, setMethod] = useState<VerificationMethod>('email');
  const value = useMemo(() => ({ details, setDetails, method, setMethod }), [details, method]);
  return <SignupDraftContext.Provider value={value}>{children}</SignupDraftContext.Provider>;
}

export function useSignupDraft(): SignupDraft {
  const ctx = useContext(SignupDraftContext);
  if (!ctx) throw new Error('useSignupDraft must be used inside SignupDraftProvider');
  return ctx;
}
