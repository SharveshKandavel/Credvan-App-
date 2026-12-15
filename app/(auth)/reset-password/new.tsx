import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, type TextInput } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { LabeledField } from '@/components/LabeledField';
import { Screen } from '@/components/Screen';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { AuthFailure, completePasswordReset } from '@/lib/auth';
import { passwordError } from '@/lib/onboarding';

const eyeIcon = require('@/assets/icons/eye.svg');
const eyeOffIcon = require('@/assets/icons/eye-off.svg');

// Figma "Password reset — New password" (247:41)
const TITLE_TOP = scale(90);
const TITLE_TO_SUBTITLE = scale(14);
const SUBTITLE_TO_FIELD = scale(46);
const FIELD_TO_POLICY = scale(8);
const POLICY_TO_CONFIRM = scale(32);
const CONFIRM_TO_SUBMIT = scale(50);

export default function NewPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({ password: false, confirm: false });
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const errors = {
    password: passwordError(password),
    confirm:
      confirm === ''
        ? 'Confirm your new password.'
        : confirm !== password
          ? 'Passwords don’t match.'
          : undefined,
  };
  const onSubmit = async () => {
    if (busy) return;
    if (errors.password || errors.confirm) {
      setTouched({ password: true, confirm: true });
      (errors.password ? passwordRef : confirmRef).current?.focus();
      return;
    }
    Keyboard.dismiss();
    setBusy(true);
    setSubmitError(undefined);
    try {
      await completePasswordReset(password);
      router.replace('/reset-password/success');
    } catch (e) {
      setSubmitError(e instanceof AuthFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll avoidKeyboard>
      <Text style={styles.title} accessibilityRole="header">
        Set a new password
      </Text>
      <Text style={styles.subtitle}>Choose a new password for your Credvan account.</Text>

      <LabeledField
        ref={passwordRef}
        size="lg"
        label="New password"
        labelStyle={typography.bodySmStrong}
        placeholder="Enter new password"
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
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
        action={{
          icon: showPassword ? eyeOffIcon : eyeIcon,
          accessibilityLabel: showPassword ? 'Hide password' : 'Show password',
          onPress: () => setShowPassword((v) => !v),
          state: { selected: showPassword },
        }}
        containerStyle={styles.field}
      />
      <Text style={styles.policy}>
        Password must contain at least 12 characters, one uppercase letter, one lowercase letter, one
        number, and one special character.
      </Text>

      <LabeledField
        ref={confirmRef}
        size="lg"
        label="Confirm new password"
        labelStyle={typography.bodySmStrong}
        placeholder="Confirm new password"
        value={confirm}
        onChangeText={(v) => {
          setConfirm(v);
          setSubmitError(undefined);
        }}
        onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
        error={touched.confirm ? errors.confirm : undefined}
        secureTextEntry={!showConfirm}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        action={{
          icon: showConfirm ? eyeOffIcon : eyeIcon,
          accessibilityLabel: showConfirm ? 'Hide confirm password' : 'Show confirm password',
          onPress: () => setShowConfirm((v) => !v),
          state: { selected: showConfirm },
        }}
        containerStyle={styles.confirmField}
      />

      {submitError ? (
        <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {submitError}
        </Text>
      ) : null}
      <Button
        label="Reset password"
        onPress={onSubmit}
        loading={busy}
        style={styles.submit}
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
  policy: {
    ...typography.caption,
    lineHeight: scale(19),
    color: colors.textSecondary,
    marginTop: FIELD_TO_POLICY,
  },
  confirmField: { marginTop: POLICY_TO_CONFIRM },
  submitError: { ...typography.caption, color: colors.textError, marginTop: spacing.md },
  submit: { marginTop: CONFIRM_TO_SUBMIT },
});
