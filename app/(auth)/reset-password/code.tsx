import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { InlineLink } from '@/components/InlineLink';
import { OTP_LENGTH, OtpInput } from '@/components/OtpInput';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { formatCountdown, useCountdown } from '@/hooks/useCountdown';
import { announce } from '@/lib/a11y';
import { AuthFailure, requestPasswordReset, verifyPasswordResetCode } from '@/lib/auth';
import { maskEmail } from '@/lib/onboarding';
import { goBack } from '@/lib/navigation';

// Figma "Password reset — Enter code" (247:27)
const TITLE_TOP = scale(90);
const TITLE_TO_SUBTITLE = scale(14);
const SUBTITLE_TO_CODE = scale(60);
const CODE_TO_MESSAGE = scale(12); // "Inline error space"
const MESSAGE_TO_VERIFY = scale(26);
const VERIFY_TO_RESEND = scale(24);
const RESEND_TO_CHANGE = scale(28);
const RESEND_SECONDS = 30;

export default function ResetCodeScreen() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const resending = useRef(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const { remaining, restart } = useCountdown(RESEND_SECONDS);

  const onVerify = async (digits: string = code) => {
    // Ref (not state) so a paste/auto-submit and a tap in the same frame can't both fire.
    if (inFlight.current || digits.length !== OTP_LENGTH) return;
    inFlight.current = true;
    setBusy(true);
    setError(undefined);
    setNotice(undefined);
    try {
      await verifyPasswordResetCode(email, digits);
      router.replace('/reset-password/new');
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
      await requestPasswordReset(email);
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

  return (
    <Screen scroll avoidKeyboard>
      <Text style={styles.title} accessibilityRole="header">
        Check your email
      </Text>
      <Text style={styles.subtitle}>
        If an account exists for {maskEmail(email)}, you’ll receive a 6-digit password reset code.
      </Text>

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
      {/* Line is always reserved so the button doesn't jump when a message appears. */}
      <Text
        style={[styles.message, error ? styles.error : styles.notice]}
        accessibilityRole={error ? 'alert' : undefined}
        accessibilityLiveRegion="polite"
      >
        {error ?? notice ?? ''}
      </Text>

      <Button
        label="Verify code"
        onPress={() => void onVerify()}
        loading={busy}
        disabled={code.length !== OTP_LENGTH}
        style={styles.verify}
      />
      <InlineLink
        prompt="Didn’t receive a code?"
        linkLabel={remaining > 0 ? `Resend in ${formatCountdown(remaining)}` : 'Resend code'}
        textStyle={typography.bodySm}
        onPress={onResend}
        disabled={remaining > 0}
        style={styles.resend}
      />
      <TextLink
        label="Change email"
        onPress={() => goBack('/forgot-password')}
        textStyle={typography.bodySmStrong}
        style={styles.change}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.display,
    color: colors.textPrimary,
    marginTop: TITLE_TOP - designSafeArea.top,
  },
  subtitle: { ...typography.bodyMd, color: colors.textSecondary, marginTop: TITLE_TO_SUBTITLE },
  code: { marginTop: SUBTITLE_TO_CODE },
  message: { ...typography.caption, marginTop: CODE_TO_MESSAGE, minHeight: typography.caption.lineHeight },
  error: { color: colors.textError },
  notice: { color: colors.textSuccess },
  verify: { marginTop: MESSAGE_TO_VERIFY - spacing.xxs },
  resend: { marginTop: VERIFY_TO_RESEND },
  change: { marginTop: RESEND_TO_CHANGE, alignSelf: 'center' },
});
