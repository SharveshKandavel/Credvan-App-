import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { InlineLink } from '@/components/InlineLink';
import { OTP_LENGTH, OtpInput } from '@/components/OtpInput';
import { Screen } from '@/components/Screen';
import { VerifyHeading } from '@/components/VerifyHeading';
import { colors, pressedOpacity, scale, sizes, spacing, typography } from '@/constants/theme';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { formatCountdown, useCountdown } from '@/hooks/useCountdown';
import { announce } from '@/lib/a11y';
import { AuthFailure, resendSignupCode, verifySignupCode } from '@/lib/auth';
import { matchEmployer, maskEmail, phoneLast4 } from '@/lib/onboarding';
import { goBack } from '@/lib/navigation';

// Figma "Verification — Email code" (209:34) / "Phone code" (209:48)
const SUBTITLE_TO_CODE = scale(48);
const CODE_TO_VERIFY = scale(50);
const VERIFY_TO_RESEND = scale(22);
const RESEND_TO_SWITCH = scale(28);
const RESEND_SECONDS = 30;

export default function VerifyCodeScreen() {
  const { details, method } = useSignupDraft();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const resending = useRef(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const { remaining, restart } = useCountdown(RESEND_SECONDS);

  const copy =
    method === 'email'
      ? {
          title: 'Check your email',
          subtitle: `Enter the 6-digit code sent to ${maskEmail(details.email)}.`,
        }
      : {
          title: 'Check your messages',
          subtitle: `Enter the 6-digit code sent to your mobile number ending in ${phoneLast4(details.phone)}.`,
        };

  const onVerify = async (digits: string = code) => {
    // Ref (not state) so a paste/auto-submit and a tap in the same frame can't both fire.
    if (inFlight.current || digits.length !== OTP_LENGTH) return;
    inFlight.current = true;
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      await verifySignupCode(details.email, digits);
      const match = await matchEmployer(details);
      if (match.matched) {
        router.replace({
          pathname: '/account-setup/connected',
          params: { employerName: match.employerName },
        });
      } else {
        router.replace('/account-setup/not-found');
      }
    } catch (e) {
      setCode('');
      setError(e instanceof AuthFailure ? e.message : 'That code didn’t work. Check it and try again.');
      // Only released on failure: after success the screen is being replaced, and a still-full
      // code must not be submittable a second time (the code is single-use).
      inFlight.current = false;
      setBusy(false);
    }
  };

  const onResend = async () => {
    if (remaining > 0 || resending.current) return;
    resending.current = true;
    setError(undefined);
    try {
      await resendSignupCode(details.email);
      setCode('');
      restart();
      setNotice('We sent you a new code.');
      announce('We sent you a new code.');
    } catch (e) {
      setError(e instanceof AuthFailure ? e.message : 'We couldn’t send a new code. Try again.');
    } finally {
      resending.current = false;
    }
  };

  const switchSlop = (sizes.touchTarget - typography.linkStrong.lineHeight) / 2;

  return (
    <Screen scroll avoidKeyboard>
      <BackButton />
      <VerifyHeading title={copy.title} subtitle={copy.subtitle} />

      <View style={styles.code}>
        <OtpInput
          value={code}
          onChange={(next) => {
            setCode(next);
            if (error) setError(undefined);
            // Submit as soon as the sixth digit lands (typed, pasted or autofilled).
            if (next.length === OTP_LENGTH) void onVerify(next);
          }}
          invalid={Boolean(error)}
        />
      </View>
      {error || notice ? (
        <Text
          style={[styles.message, error ? styles.error : styles.notice]}
          accessibilityRole={error ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
        >
          {error ?? notice}
        </Text>
      ) : null}

      <Button
        label="Verify"
        onPress={() => void onVerify()}
        loading={busy}
        disabled={code.length !== OTP_LENGTH}
        style={styles.verify}
      />

      <InlineLink
        prompt="Didn’t receive a code?"
        linkLabel={remaining > 0 ? `Resend in ${formatCountdown(remaining)}` : 'Resend code'}
        textStyle={typography.link}
        onPress={onResend}
        disabled={remaining > 0}
        style={styles.resend}
      />

      <Pressable
        accessibilityRole="button"
        hitSlop={switchSlop}
        onPress={() => goBack('/welcome')}
        style={({ pressed }) => [styles.switch, pressed && { opacity: pressedOpacity }]}
      >
        <Text style={styles.switchLabel}>Use a different verification method</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  code: { marginTop: SUBTITLE_TO_CODE },
  // Figma "Inline error space" sits 16pt under the code boxes.
  message: { ...typography.caption, marginTop: spacing.md },
  error: { color: colors.textError },
  notice: { color: colors.textSuccess },
  verify: { marginTop: CODE_TO_VERIFY },
  resend: { marginTop: VERIFY_TO_RESEND },
  switch: { marginTop: RESEND_TO_SWITCH, alignSelf: 'center' },
  switchLabel: { ...typography.linkStrong, color: colors.bgBrand, textAlign: 'center' },
});
