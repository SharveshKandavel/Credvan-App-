import { useHomeSummary } from '@/hooks/useHomeSummary';
import { useLinkedBank, type LinkedBank } from '@/lib/linkedBank';

/** Where cash-outs go: a bank linked this session, else the one saved on the account (if any). */
export function usePayoutAccount(): { account: LinkedBank | null; loading: boolean } {
  const linked = useLinkedBank();
  const { summary, loading } = useHomeSummary();
  if (linked) return { account: linked, loading: false };
  const saved = summary?.payoutAccount;
  return {
    account: saved ? { institutionName: saved.institutionName, accountType: 'Checking', mask: saved.mask } : null,
    loading,
  };
}
