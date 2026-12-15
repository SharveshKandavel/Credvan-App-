import { Stack } from 'expo-router';

import { SignupDraftProvider } from '@/hooks/useSignupDraft';

export default function GroupLayout() {
  return (
    <SignupDraftProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SignupDraftProvider>
  );
}
