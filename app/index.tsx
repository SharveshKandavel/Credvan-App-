import { Redirect } from 'expo-router';

import { useSession } from '@/hooks/useSession';

export default function Index() {
  const { session, loading } = useSession();
  if (loading) return null;
  // TODO: route employers to (employer) once the role gate reads profiles.role.
  return <Redirect href={session ? '/home' : '/welcome'} />;
}
