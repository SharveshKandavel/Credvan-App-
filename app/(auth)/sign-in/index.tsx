import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, type TextInput } from 'react-native';
import { router } from 'expo-router';

import { BiometricButton } from '@/components/BiometricButton';
import { Button } from '@/components/Button';
import { InlineLink } from '@/components/InlineLink';
import { LabeledField } from '@/components/LabeledField';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { AuthFailure, signInWithPassword } from '@/lib/auth';
import { emailError } from '@/lib/onboarding';

const eyeIcon = require('@/assets/icons/eye.svg');
const eyeOffIcon = require('@/assets/icons/eye-off.svg');

// Figma "Sign in" (241:17) vertical rhythm
const TITLE_TOP = scale(72);
const TITLE_TO_SUBTITLE = scale(12);
const SUBTITLE_TO_EMAIL = scale(38);
const FIELD_TO_LINK = scale(6);
const LINK_TO_FIELD = scale(16);
const FORGOT_TO_SUBMIT = scale(52);
const BIOMETRIC_TO_PROMPT = scale(30);

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const errors = {
    email: emailError(email),
    password: password === '' ? 'Enter your password.' : undefined,
  };

  const onSubmit = async () => {
    if (busy) return;
    // Don't leave a dead button: show what is missing and move the cursor there.
    if (errors.email || errors.password) {
      setTouched({ email: true, password: true });
      (errors.email ? emailRef : passwordRef).current?.focus();
      return;
    }
    setBusy(true);
    setSubmitError(undefined);
    Keyboard.dismiss();
    try {
      await signInWithPassword(email, password);
      router.replace('/home');
    } catch (e) {
      setSubmitError(e instanceof AuthFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll avoidKeyboard>
      <Text style={styles.title} accessibilityRole="header">
        Welcome back
      </Text>
      <Text style={styles.subtitle}>Enter the email address linked to your account.</Text>

      <LabeledField
        ref={emailRef}
        size="lg"
        label="Email address"
        labelStyle={styles.fieldLabel}
        placeholder="Email address"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setSubmitError(undefined);
        }}
        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
        error={touched.email ? errors.email : undefined}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        containerStyle={styles.emailField}
      />
      <TextLink
        label="Use phone number instead"
        onPress={() => router.replace('/sign-in/phone')}
        style={styles.useOther}
      />

      <LabeledField
        ref={passwordRef}
        size="lg"
        label="Password"
        labelStyle={styles.fieldLabel}
        placeholder="Password"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          setSubmitError(undefined);
        }}
        onBlur={() => setTouched((t) => ({ ...t, password: true }))}
        error={touched.password ? errors.password : undefined}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        action={{
          icon: showPassword ? eyeOffIcon : eyeIcon,
          accessibilityLabel: showPassword ? 'Hide password' : 'Show password',
          onPress: () => setShowPassword((v) => !v),
          state: { selected: showPassword },
        }}
        containerStyle={styles.passwordField}
      />
      <TextLink
        label="Forgot password?"
        onPress={() => router.push('/forgot-password')}
        style={styles.forgot}
      />

      {submitError ? (
        <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {submitError}
        </Text>
      ) : null}
      <Button
        label="Sign in"
        onPress={onSubmit}
        loading={busy}
        style={submitError ? styles.submitAfterError : styles.submit}
      />
      <BiometricButton variant="neutral" style={styles.biometric} />

      <InlineLink
        prompt="Don’t have an account?"
        linkLabel="Create an account"
        textStyle={typography.bodySm}
        promptStyle={styles.promptText}
        linkStyle={styles.promptLink}
        onPress={() => router.replace('/signup')}
        style={styles.prompt}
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
  subtitle: { ...typography.bodyLg, color: colors.textSecondary, marginTop: TITLE_TO_SUBTITLE },
  fieldLabel: typography.bodySmStrong,
  emailField: { marginTop: SUBTITLE_TO_EMAIL },
  useOther: { marginTop: FIELD_TO_LINK },
  passwordField: { marginTop: LINK_TO_FIELD },
  forgot: { marginTop: LINK_TO_FIELD },
  submitError: { ...typography.caption, color: colors.textError, marginTop: spacing.gutter },
  submit: { marginTop: FORGOT_TO_SUBMIT },
  submitAfterError: { marginTop: spacing.md },
  biometric: { marginTop: spacing.md },
  prompt: { marginTop: BIOMETRIC_TO_PROMPT, marginBottom: spacing.gutter },
  promptText: { color: colors.textSecondary },
  promptLink: { ...typography.bodySmStrong, color: colors.bgBrand },
});
