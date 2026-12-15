import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View, type TextInput } from 'react-native';
import { router } from 'expo-router';

import { BiometricButton } from '@/components/BiometricButton';
import { Button } from '@/components/Button';
import { LabeledField } from '@/components/LabeledField';
import { OrDivider } from '@/components/OrDivider';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import { borders, colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { AuthFailure, sendPhoneSignInCode } from '@/lib/auth';
import { formatUsPhoneInput, normalizeUsPhone, phoneError } from '@/lib/onboarding';

// Figma "Sign in with phone" (256:17) vertical rhythm
const TITLE_TOP = scale(72);
const TITLE_TO_SUBTITLE = scale(12);
const SUBTITLE_TO_FIELD = scale(42);
const FIELD_TO_LINK = scale(19);
const LINK_TO_SUBMIT = scale(29);
const SUBMIT_TO_DIVIDER = scale(36);
const DIVIDER_TO_BIOMETRIC = scale(28);
const COUNTRY_CODE_WIDTH = scale(54);
const COUNTRY_DIVIDER_HEIGHT = scale(32);
const COUNTRY_DIVIDER_GAP = scale(8);

export default function SignInWithPhoneScreen() {
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const phoneRef = useRef<TextInput>(null);

  const error = phoneError(phone);

  const onSend = async () => {
    if (busy) return;
    if (error) {
      setTouched(true);
      phoneRef.current?.focus();
      return;
    }
    const digits = normalizeUsPhone(phone);
    setBusy(true);
    setSubmitError(undefined);
    Keyboard.dismiss();
    try {
      await sendPhoneSignInCode(digits);
      router.push({ pathname: '/sign-in/code', params: { phone: digits } });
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
      <Text style={styles.subtitle}>
        Enter the mobile number linked to your account. We’ll text you a verification code.
      </Text>

      <LabeledField
        ref={phoneRef}
        size="lg"
        label="Mobile number"
        labelStyle={styles.fieldLabel}
        placeholder="Enter your mobile number"
        value={phone}
        onChangeText={(v) => {
          setPhone(formatUsPhoneInput(v));
          setSubmitError(undefined);
        }}
        onBlur={() => setTouched(true)}
        error={touched ? error : undefined}
        autoComplete="tel"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        returnKeyType="send"
        onSubmitEditing={onSend}
        leading={
          // US-only for now, so the country code is fixed at +1.
          <View style={styles.countryCode} accessible accessibilityLabel="Country code plus 1, United States">
            <Text style={styles.countryCodeText}>+1 ⌄</Text>
            <View style={styles.countryDivider} />
          </View>
        }
        containerStyle={styles.field}
      />
      <TextLink
        label="Use email instead"
        onPress={() => router.replace('/sign-in')}
        style={styles.useOther}
      />

      {submitError ? (
        <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {submitError}
        </Text>
      ) : null}
      <Button
        label="Send code"
        onPress={onSend}
        loading={busy}
        style={submitError ? styles.submitAfterError : styles.submit}
      />

      <OrDivider style={styles.divider} />
      <BiometricButton style={styles.biometric} />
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
  field: { marginTop: SUBTITLE_TO_FIELD },
  countryCode: { flexDirection: 'row', alignItems: 'center', columnGap: COUNTRY_DIVIDER_GAP },
  countryCodeText: { ...typography.linkStrong, color: colors.textPrimary, width: COUNTRY_CODE_WIDTH },
  countryDivider: {
    width: borders.thin,
    height: COUNTRY_DIVIDER_HEIGHT,
    backgroundColor: colors.borderDefault,
  },
  useOther: { marginTop: FIELD_TO_LINK },
  submitError: { ...typography.caption, color: colors.textError, marginTop: spacing.gutter },
  submit: { marginTop: LINK_TO_SUBMIT },
  submitAfterError: { marginTop: spacing.md },
  divider: { marginTop: SUBMIT_TO_DIVIDER },
  biometric: { marginTop: DIVIDER_TO_BIOMETRIC, marginBottom: spacing.gutter },
});
