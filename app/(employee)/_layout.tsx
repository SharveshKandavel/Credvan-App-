import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/hooks/useSession';

/**
 * Employee area: the tab bar lives in (tabs); everything else (cash-out, profile…) stacks above it.
 * Signed-out visitors (an expired session, a stale deep link) are sent back to the start.
 */
export default function EmployeeLayout() {
  const { session, loading } = useSession();
  if (!loading && !session) return <Redirect href="/welcome" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
