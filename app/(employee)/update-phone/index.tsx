import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';

import { CodeStep } from '@/components/CodeStep';
import { scale } from '@/constants/theme';
import { useCountdown } from '@/hooks/useCountdown';
import { useProfile } from '@/hooks/useProfile';
import { AuthFailure, sendIdentityCode, verifyIdentityCode } from '@/lib/auth';
import { maskEmail } from '@/lib/onboarding';

const RESEND_SECONDS = 30;

// Figma "Update phone — Confirm identity" (361:43)
export default function UpdatePhoneConfirmIdentityScreen() {
  const { profile } = useProfile();
  const email = profile.email;
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const { remaining, restart } = useCountdown(RESEND_SECONDS);
  const sent = useRef(false);

  const send = async (): Promise<boolean> => {
    setError(undefined);
    try {
      await sendIdentityCode(email);
      restart();
      return true;
    } catch (e) {
      setError(e instanceof AuthFailure ? e.message : 'We couldn’t send a code. Try again.');
      return false;
    }
  };

  // The code goes out as soon as the screen opens; the ref stops dev double-mounts re-sending.
  useEffect(() => {
    if (!email || sent.current) return;
    sent.current = true;
    send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  const onSubmit = async () => {
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      await verifyIdentityCode(email, code);
      router.replace('/update-phone/new-number');
    } catch (e) {
      setCode('');
      setError(e instanceof AuthFailure ? e.message : 'That code didn’t work. Check it and try again.');
    } finally {
      setBusy(false);
    }
  };

  const onResend = async () => {
    setNotice(undefined);
    if (await send()) {
      setCode('');
      setNotice('We sent you a new code.');
    }
  };

  return (
    <CodeStep
      headerTitle="Update phone number"
      heading="Confirm it’s you"
      subtitle={`Enter the code sent to ${maskEmail(email)} to update your phone number.`}
      code={code}
      onCodeChange={(next) => {
        setCode(next);
        if (error) setError(undefined);
      }}
      submitLabel="Verify and continue"
      busy={busy}
      onSubmit={onSubmit}
      codeToButton={scale(176)}
      error={error}
      notice={notice}
      resendIn={remaining}
      onResend={onResend}
      linkLabel="Can’t access this email? Contact support"
      onLinkPress={() => router.push('/contact-support')}
      onClose={() => router.dismissTo('/profile')}
    />
  );
}
