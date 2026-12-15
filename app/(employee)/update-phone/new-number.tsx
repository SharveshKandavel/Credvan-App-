import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View, type TextInput } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { FlowHeader } from '@/components/FlowHeader';
import { LabeledField } from '@/components/LabeledField';
import { Screen } from '@/components/Screen';
import { colors, scale, spacing, typography } from '@/constants/theme';
import { useProfile } from '@/hooks/useProfile';
import { AuthFailure, requestPhoneChange } from '@/lib/auth';
import { formatUsPhoneInput, normalizeUsPhone, phoneError } from '@/lib/onboarding';

// Figma "Update phone — New number" (361:62)
const HEADING_TO_SUBTITLE = scale(18);
const SUBTITLE_TO_FIELD = scale(37); // 215 → 252 label
const FIELD_TO_BUTTON = scale(152); // field ends 338, CTA at 490
const COUNTRY_CODE_WIDTH = scale(68); // "+1 ⌄" → number starts at x=120

export default function UpdatePhoneNewNumberScreen() {
  const { profile } = useProfile();
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const digits = normalizeUsPhone(phone);
  const error =
    phoneError(phone) ?? (digits === profile.phone ? 'That’s already your number.' : undefined);
  const phoneRef = useRef<TextInput>(null);

  const onSend = async () => {
    if (busy) return;
    if (error) {
      setTouched(true);
      phoneRef.current?.focus();
      return;
    }
    Keyboard.dismiss();
    setBusy(true);
    setSubmitError(undefined);
    try {
      await requestPhoneChange(digits);
      router.push({ pathname: '/update-phone/verify', params: { phone: digits } });
    } catch (e) {
      setSubmitError(e instanceof AuthFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll avoidKeyboard>
      <FlowHeader title="Update phone number" onClose={() => router.dismissTo('/profile')} />
      <Text style={styles.heading} accessibilityRole="header">
        Enter your new phone number
      </Text>
      <Text style={styles.subtitle}>We’ll text you a code to confirm this number.</Text>

      <LabeledField
        ref={phoneRef}
        size="lg"
        label="New mobile number"
        labelStyle={typography.labelRelaxed}
        value={phone}
        onChangeText={(v) => {
          setPhone(formatUsPhoneInput(v));
          setSubmitError(undefined);
        }}
        onBlur={() => setTouched(true)}
        error={touched ? error : undefined}
        placeholder="(555) 123-4567"
        autoFocus
        autoComplete="tel"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        returnKeyType="send"
        onSubmitEditing={onSend}
        leading={
          // US-only for now, so the country code is fixed at +1.
          <View style={styles.countryCode} accessible accessibilityLabel="Country code plus 1">
            <Text style={styles.countryCodeText}>+1 ⌄</Text>
          </View>
        }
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
  countryCode: { width: COUNTRY_CODE_WIDTH },
  countryCodeText: { ...typography.linkStrong, color: colors.textPrimary },
  // The CTA keeps Figma's fixed Y (so it sits above the keyboard); errors take the gap above it.
  cta: { marginTop: FIELD_TO_BUTTON, marginBottom: spacing.gutter },
  submitError: { ...typography.caption, color: colors.textError, marginBottom: spacing.xs },
});
