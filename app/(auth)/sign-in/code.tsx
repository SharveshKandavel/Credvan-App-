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
import { AuthFailure, sendPhoneSignInCode, verifyPhoneSignInCode } from '@/lib/auth';
import { announce } from '@/lib/a11y';
import { phoneLast4 } from '@/lib/onboarding';
import { goBack } from '@/lib/navigation';

// Figma "Phone sign-in — Enter code" (263:17) vertical rhythm
const TITLE_TOP = scale(90);
const TITLE_TO_SUBTITLE = scale(14);
const SUBTITLE_TO_CODE = scale(60);
const MESSAGE_TO_SUBMIT = scale(30);
const SUBMIT_TO_RESEND = scale(28);
const RESEND_TO_CHANGE = scale(30);
const RESEND_SECONDS = 30;

export default function PhoneSignInCodeScreen() {
  const { phone = '' } = useLocalSearchParams<{ phone?: string }>();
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
      await verifyPhoneSignInCode(phone, digits);
      router.replace('/home');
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
      await sendPhoneSignInCode(phone);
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
        Check your messages
      </Text>
      <Text style={styles.subtitle}>
        {`Enter the 6-digit code sent to your mobile number ending in ${phoneLast4(phone)}.`}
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
      {/* Figma reserves an 18pt "Inline error space" so the layout doesn't jump. */}
      <Text
        style={[styles.message, error ? styles.error : styles.notice]}
        accessibilityRole={error ? 'alert' : undefined}
        accessibilityLiveRegion="polite"
      >
        {error ?? notice ?? ''}
      </Text>

      <Button
        label="Sign in"
        onPress={() => void onVerify()}
        loading={busy}
        disabled={code.length !== OTP_LENGTH}
        style={styles.submit}
      />
      <InlineLink
        prompt="Didn’t receive a code?"
        linkLabel={remaining > 0 ? `Resend in ${formatCountdown(remaining)}` : 'Resend code'}
        textStyle={typography.link}
        onPress={onResend}
        disabled={remaining > 0}
        style={styles.resend}
      />
      <TextLink
        label="Change phone number"
        onPress={() => goBack('/welcome')}
        textStyle={styles.changeText}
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
  message: {
    ...typography.caption,
    marginTop: spacing.md,
    minHeight: typography.caption.lineHeight,
  },
  error: { color: colors.textError },
  notice: { color: colors.textSuccess },
  submit: { marginTop: MESSAGE_TO_SUBMIT },
  resend: { marginTop: SUBMIT_TO_RESEND },
  change: { marginTop: RESEND_TO_CHANGE, alignSelf: 'center' },
  changeText: typography.linkStrong,
});
