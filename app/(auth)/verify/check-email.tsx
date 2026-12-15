import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { InlineLink } from '@/components/InlineLink';
import { Screen } from '@/components/Screen';
import { VerifyHeading } from '@/components/VerifyHeading';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { AuthFailure, resendSignupCode } from '@/lib/auth';
import { maskEmail } from '@/lib/onboarding';

const CTA_BOTTOM_GAP = scale(60);

/**
 * Interim "confirm by link" step while Supabase's default email template is in use
 * (see EMAIL_CONFIRMATION). Not a Figma frame — built from the verification frames' parts.
 */
export default function CheckEmailScreen() {
  const { details } = useSignupDraft();
  const [message, setMessage] = useState<{ text: string; isError: boolean }>();
  const [sending, setSending] = useState(false);

  const onResend = async () => {
    if (sending) return;
    setSending(true);
    setMessage(undefined);
    try {
      await resendSignupCode(details.email);
      setMessage({ text: 'We sent you a new email. It can take a minute to arrive.', isError: false });
    } catch (e) {
      setMessage({
        text: e instanceof AuthFailure ? e.message : 'We couldn’t send a new email. Try again.',
        isError: true,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen>
      <BackButton />
      <VerifyHeading
        title="Check your email"
        subtitle={`We sent a confirmation link to ${maskEmail(details.email)}. Tap the link in that email, then come back here and sign in. Check your spam folder if you don’t see it.`}
      />

      <InlineLink
        prompt="Didn’t get the email?"
        linkLabel={sending ? 'Sending…' : 'Resend'}
        disabled={sending}
        textStyle={typography.link}
        onPress={onResend}
        style={styles.resend}
      />
      {message ? (
        <Text
          style={[styles.message, { color: message.isError ? colors.textError : colors.textSuccess }]}
          accessibilityRole={message.isError ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
        >
          {message.text}
        </Text>
      ) : null}

      <Button label="Sign in" onPress={() => router.replace('/sign-in')} style={styles.cta} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  resend: { marginTop: spacing.section },
  message: { ...typography.caption, textAlign: 'center', marginTop: spacing.sm },
  cta: { marginTop: 'auto', marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom },
});
