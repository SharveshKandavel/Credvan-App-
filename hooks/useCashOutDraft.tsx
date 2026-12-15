import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { useHomeSummary } from '@/hooks/useHomeSummary';
import { useLinkedBank } from '@/lib/linkedBank';
import { newIdempotencyKey, type CashOutMethod } from '@/lib/cashout';
import type { PayoutAccount } from '@/lib/home';

type CashOutDraft = {
  availableCents: number;
  payoutAccount: PayoutAccount | null;
  loading: boolean;
  amountCents: number;
  setAmountCents: (cents: number) => void;
  method: CashOutMethod | null;
  setMethod: (method: CashOutMethod) => void;
  /** Stable for the whole flow; regenerated when the amount or method changes. */
  idempotencyKey: string;
};

const CashOutDraftContext = createContext<CashOutDraft | null>(null);

/** Holds the in-progress cash-out (amount + method) across the four cash-out screens. */
export function CashOutDraftProvider({ children }: { children: ReactNode }) {
  const { summary, loading } = useHomeSummary();
  const linked = useLinkedBank();
  const [amountCents, setAmount] = useState(0);
  const [method, setMethodState] = useState<CashOutMethod | null>(null);
  const [idempotencyKey, setKey] = useState(newIdempotencyKey);

  const value = useMemo<CashOutDraft>(
    () => ({
      availableCents: summary?.availableCents ?? 0,
      payoutAccount: linked
        ? { institutionName: linked.institutionName, mask: linked.mask }
        : (summary?.payoutAccount ?? null),
      loading,
      amountCents,
      setAmountCents: (cents) => {
        setAmount(cents);
        setKey(newIdempotencyKey());
      },
      method,
      setMethod: (next) => {
        setMethodState(next);
        setKey(newIdempotencyKey());
      },
      idempotencyKey,
    }),
    [summary, linked, loading, amountCents, method, idempotencyKey],
  );

  return <CashOutDraftContext.Provider value={value}>{children}</CashOutDraftContext.Provider>;
}

export function useCashOutDraft(): CashOutDraft {
  const ctx = useContext(CashOutDraftContext);
  if (!ctx) throw new Error('useCashOutDraft must be used inside CashOutDraftProvider');
  return ctx;
}
