import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, type TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { LabeledField } from '@/components/LabeledField';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { AuthFailure, requestPasswordReset } from '@/lib/auth';
import { emailError } from '@/lib/onboarding';
import { goBack } from '@/lib/navigation';

// Figma "Password reset — Forgot password" (247:17)
const TITLE_TOP = scale(72);
const TITLE_TO_SUBTITLE = scale(16);
const SUBTITLE_TO_FIELD = scale(38);
const FIELD_TO_SUBMIT = scale(28);
const SUBMIT_TO_BACK = scale(16);

export default function ForgotPasswordScreen() {
  // Opened from Manage security → Reset: start with the signed-in account's email.
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const error = emailError(email);
  const emailRef = useRef<TextInput>(null);

  const onSubmit = async () => {
    if (busy) return;
    if (error) {
      setTouched(true);
      emailRef.current?.focus();
      return;
    }
    Keyboard.dismiss();
    setBusy(true);
    setSubmitError(undefined);
    try {
      await requestPasswordReset(email);
      router.push({ pathname: '/reset-password/code', params: { email: email.trim() } });
    } catch (e) {
      setSubmitError(e instanceof AuthFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll avoidKeyboard>
      <Text style={styles.title} accessibilityRole="header">
        Forgot your password?
      </Text>
      <Text style={styles.subtitle}>
        Enter your account email address. We’ll send you a code to reset your password.
      </Text>

      <LabeledField
        ref={emailRef}
        size="lg"
        label="Email address"
        labelStyle={typography.bodySmStrong}
        placeholder="Enter your email address"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setSubmitError(undefined);
        }}
        onBlur={() => setTouched(true)}
        error={touched ? error : undefined}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={onSubmit}
        containerStyle={styles.field}
      />

      {submitError ? (
        <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {submitError}
        </Text>
      ) : null}
      <Button
        label="Send reset code"
        onPress={onSubmit}
        loading={busy}
        style={styles.submit}
      />
      <TextLink
        label="Back to sign in"
        onPress={() => goBack('/sign-in')}
        textStyle={typography.bodySmStrong}
        style={styles.back}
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
  field: { marginTop: SUBTITLE_TO_FIELD },
  submitError: { ...typography.caption, color: colors.textError, marginTop: spacing.md },
  submit: { marginTop: FIELD_TO_SUBMIT },
  back: { marginTop: SUBMIT_TO_BACK, alignSelf: 'center' },
});
