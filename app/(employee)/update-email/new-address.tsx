import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View, type TextInput } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { FlowHeader } from '@/components/FlowHeader';
import { LabeledField } from '@/components/LabeledField';
import { Screen } from '@/components/Screen';
import { colors, scale, spacing, typography } from '@/constants/theme';
import { useProfile } from '@/hooks/useProfile';
import { AuthFailure, requestEmailChange } from '@/lib/auth';
import { emailError } from '@/lib/onboarding';

// Figma "Update email — New address" (361:113)
const HEADING_TO_SUBTITLE = scale(18);
const SUBTITLE_TO_FIELD = scale(37);
const FIELD_TO_BUTTON = scale(158); // field ends 334, CTA at 492

export default function UpdateEmailNewAddressScreen() {
  const { profile } = useProfile();
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const next = email.trim().toLowerCase();
  const error =
    emailError(email) ?? (next === profile.email.toLowerCase() ? 'That’s already your email address.' : undefined);
  const emailRef = useRef<TextInput>(null);

  const onSend = async () => {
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
      await requestEmailChange(next);
      router.push({ pathname: '/update-email/verify', params: { email: next } });
    } catch (e) {
      setSubmitError(e instanceof AuthFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll avoidKeyboard>
      <FlowHeader title="Update email address" onClose={() => router.dismissTo('/profile')} />
      <Text style={styles.heading} accessibilityRole="header">
        Enter your new email address
      </Text>
      <Text style={styles.subtitle}>We’ll email you a code to confirm this address.</Text>

      <LabeledField
        ref={emailRef}
        label="New email address"
        labelStyle={typography.labelRelaxed}
        placeholder="name@example.com"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setSubmitError(undefined);
        }}
        onBlur={() => setTouched(true)}
        error={touched ? error : undefined}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={onSend}
        containerStyle={styles.field}
      />

      <View style={styles.cta}>
        {submitError ? (
          <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {submitError}
          </Text>
        ) : null}
        <Button
          size="compact"
          label="Send code"
          onPress={onSend}
          loading={busy}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.heading, color: colors.textPrimary },
  subtitle: { ...typography.link, color: colors.textSecondary, marginTop: HEADING_TO_SUBTITLE },
  field: { marginTop: SUBTITLE_TO_FIELD },
  // The CTA keeps Figma's fixed Y (so it sits above the keyboard); errors take the gap above it.
  cta: { marginTop: FIELD_TO_BUTTON, marginBottom: spacing.gutter },
  submitError: { ...typography.caption, color: colors.textError, marginBottom: spacing.xs },
});
