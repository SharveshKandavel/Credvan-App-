import { Stack } from 'expo-router';

import { CashOutDraftProvider } from '@/hooks/useCashOutDraft';

/** Cash-out flow: amount → timing → confirm → requested, sharing one in-progress draft. */
export default function CashOutLayout() {
  return (
    <CashOutDraftProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </CashOutDraftProvider>
  );
}
