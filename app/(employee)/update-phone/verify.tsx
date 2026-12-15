import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import { CodeStep } from '@/components/CodeStep';
import { scale } from '@/constants/theme';
import { useCountdown } from '@/hooks/useCountdown';
import { AuthFailure, confirmPhoneChange, requestPhoneChange } from '@/lib/auth';
import { phoneLast4 } from '@/lib/onboarding';
import { goBack } from '@/lib/navigation';

const RESEND_SECONDS = 30;

// Figma "Update phone — Verify new number" (361:75)
export default function UpdatePhoneVerifyScreen() {
  const { phone = '' } = useLocalSearchParams<{ phone?: string }>();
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
      await confirmPhoneChange(phone, code);
      // Profile reloads on focus, so it shows the new number.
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
      await requestPhoneChange(phone);
      restart();
      setCode('');
      setNotice('We sent you a new code.');
    } catch (e) {
      setError(e instanceof AuthFailure ? e.message : 'We couldn’t send a new code. Try again.');
    }
  };

  return (
    <CodeStep
      headerTitle="Verify new number"
      heading="Check your messages"
      subtitle={`Enter the code sent to your new number ending in ${phoneLast4(phone)}.`}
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
      linkLabel="Change number"
      onLinkPress={() => goBack('/update-phone/new-number')}
      onClose={() => router.dismissTo('/profile')}
    />
  );
}
