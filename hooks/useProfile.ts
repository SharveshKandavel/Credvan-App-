import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { useSession } from '@/hooks/useSession';
import { supabase } from '@/lib/supabase';

export type ProfileSummary = {
  firstName: string;
  lastName: string;
  /** Payroll name, as entered at sign-up. */
  fullName: string;
  /** Digits only, US 10-digit; empty when none is saved. */
  phone: string;
  email: string;
  /** Phone confirmed on the auth user (E.164 digits); empty until a phone has been verified. */
  authPhone: string;
};

const EMPTY: ProfileSummary = {
  firstName: '',
  lastName: '',
  fullName: '',
  phone: '',
  email: '',
  authPhone: '',
};

/** The signed-in user's profile row + auth email. Reloads whenever the screen regains focus. */
export function useProfile(): { profile: ProfileSummary; loading: boolean } {
  const { session } = useSession();
  const userId = session?.user.id;
  const email = session?.user.email ?? '';
  const authPhone = session?.user.phone ?? '';
  const [row, setRow] = useState<Omit<ProfileSummary, 'email' | 'authPhone'>>();
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let active = true;
      supabase
        .from('profiles')
        .select('first_name, last_name, full_name, phone')
        .eq('id', userId)
        .is('archived_at', null)
        .maybeSingle()
        .then(({ data, error }) => {
          if (!active) return;
          if (error) {
            // Keep whatever was loaded before; just stop the loading state.
            setLoading(false);
            return;
          }
          setRow({
            firstName: data?.first_name ?? '',
            lastName: data?.last_name ?? '',
            fullName: data?.full_name ?? '',
            phone: data?.phone ?? '',
          });
          setLoading(false);
        })
        .then(undefined, () => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [userId]),
  );

  return { profile: { ...(row ?? EMPTY), email, authPhone }, loading };
}
