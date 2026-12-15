import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import { CodeStep } from '@/components/CodeStep';
import { scale } from '@/constants/theme';
import { useCountdown } from '@/hooks/useCountdown';
import { AuthFailure, confirmEmailChange, requestEmailChange } from '@/lib/auth';
import { goBack } from '@/lib/navigation';

const RESEND_SECONDS = 30;

// Figma "Update email — Verify new email" (361:125)
export default function UpdateEmailVerifyScreen() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const { remaining, restart } = useCountdown(RESEND_SECONDS);

  const onSubmit = async () => {
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      await confirmEmailChange(email, code);
      router.dismissTo('/profile');
    } catch (e) {
      setCode('');
      setError(e instanceof AuthFailure ? e.message : 'That code didn’t work. Check it and try again.');
    } finally {
      setBusy(false);
    }
  };

  const onResend = async () => {
    setError(undefined);
    setNotice(undefined);
    try {
      await requestEmailChange(email);
      restart();
      setCode('');
      setNotice('We sent you a new code.');
    } catch (e) {
      setError(e instanceof AuthFailure ? e.message : 'We couldn’t send a new code. Try again.');
    }
  };

  return (
    <CodeStep
      headerTitle="Verify new email"
      heading="Check your email"
      subtitle={`Enter the code sent to ${email}.`}
      code={code}
      onCodeChange={(next) => {
        setCode(next);
        if (error) setError(undefined);
      }}
      submitLabel="Verify and save"
      busy={busy}
      onSubmit={onSubmit}
      codeToButton={scale(212)}
      error={error}
      notice={notice}
      resendIn={remaining}
      onResend={onResend}
      linkLabel="Change email address"
      onLinkPress={() => goBack('/update-email/new-address')}
      onClose={() => router.dismissTo('/profile')}
    />
  );
}
