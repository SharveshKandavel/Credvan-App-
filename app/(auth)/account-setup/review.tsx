import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View, type TextInput } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { InlineLink } from '@/components/InlineLink';
import { LabeledField } from '@/components/LabeledField';
import { Screen } from '@/components/Screen';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import {
  emailError,
  formatUsPhoneInput,
  matchEmployer,
  normalizeUsPhone,
  phoneError,
  requiredError,
} from '@/lib/onboarding';

type Field = 'firstName' | 'lastName' | 'email' | 'phone';

// Figma "Account setup — Review your details" (212:17)
const TITLE_TOP = scale(62);
const TITLE_TO_SUBTITLE = scale(12);
const SUBTITLE_TO_FIELDS = scale(20);
const FIELD_GROUP_GAP = scale(22);
const FIELD_TO_HELPER = scale(6);
const FIELDS_TO_CTA = scale(44);
const CTA_TO_LINK = scale(26);
const LINK_BOTTOM_GAP = scale(96); // 874 − 778

export default function ReviewDetailsScreen() {
  const { details, setDetails } = useSignupDraft();
  const [firstName, setFirstName] = useState(details.firstName);
  const [lastName, setLastName] = useState(details.lastName);
  const [email, setEmail] = useState(details.email);
  const [phone, setPhone] = useState(formatUsPhoneInput(details.phone));
  const [employeeId, setEmployeeId] = useState(details.employeeId);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    firstName: false,
    lastName: false,
    email: false,
    phone: false,
  });
  const touch = (field: Field) => () => setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

  const errors: Record<Field, string | undefined> = {
    firstName: requiredError(firstName, 'first name'),
    lastName: requiredError(lastName, 'last name'),
    email: emailError(email),
    phone: phoneError(phone),
  };
  const shown = (field: Field) => (touched[field] ? errors[field] : undefined);
  const [submitError, setSubmitError] = useState<string>();
  const lastNameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const employeeIdRef = useRef<TextInput>(null);
  const firstNameRef = useRef<TextInput>(null);

  const onSave = async () => {
    if (busy) return;
    // Reveal every problem and jump to the first one instead of leaving a dead button.
    const order: [Field, typeof firstNameRef][] = [
      ['firstName', firstNameRef],
      ['lastName', lastNameRef],
      ['email', emailRef],
      ['phone', phoneRef],
    ];
    const bad = order.find(([f]) => errors[f]);
    if (bad) {
      setTouched({ firstName: true, lastName: true, email: true, phone: true });
      bad[1].current?.focus();
      return;
    }
    Keyboard.dismiss();
    setSubmitError(undefined);
    const next = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: normalizeUsPhone(phone),
      employeeId: employeeId.trim(),
    };
    setDetails(next);

    // Changed contact details must be verified again (per the helper copy).
    if (next.email !== details.email || next.phone !== details.phone) {
      router.replace('/verify');
      return;
    }

    setBusy(true);
    try {
      const match = await matchEmployer(next);
      if (match.matched) {
        router.replace({
          pathname: '/account-setup/connected',
          params: { employerName: match.employerName },
        });
      } else {
        setSubmitError(
          'We still couldn’t match your details. Check them against your payroll records, or contact support.',
        );
      }
    } catch {
      setSubmitError('Something went wrong. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll avoidKeyboard>
      <Text style={styles.title} accessibilityRole="header">
        Review your details
      </Text>
      <Text style={styles.subtitle}>
        Make sure your details match your employer’s payroll records so we can connect your
        account.
      </Text>

      <View style={styles.nameRow}>
        <LabeledField
          ref={firstNameRef}
          label="First name"
          value={firstName}
          onChangeText={setFirstName}
          onBlur={touch('firstName')}
          error={shown('firstName')}
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="next"
          onSubmitEditing={() => lastNameRef.current?.focus()}
          containerStyle={styles.half}
        />
        <LabeledField
          ref={lastNameRef}
          label="Last name"
          value={lastName}
          onChangeText={setLastName}
          onBlur={touch('lastName')}
          error={shown('lastName')}
          autoCapitalize="words"
          autoComplete="family-name"
          textContentType="familyName"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
          containerStyle={styles.half}
        />
      </View>

      <LabeledField
        ref={emailRef}
        label="Email address"
        value={email}
        onChangeText={setEmail}
        onBlur={touch('email')}
        error={shown('email')}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => phoneRef.current?.focus()}
        containerStyle={styles.group}
      />
      <LabeledField
        ref={phoneRef}
        label="Mobile number"
        value={phone}
        onChangeText={(v) => setPhone(formatUsPhoneInput(v))}
        onBlur={touch('phone')}
        error={shown('phone')}
        autoComplete="tel"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        returnKeyType="next"
        onSubmitEditing={() => employeeIdRef.current?.focus()}
        containerStyle={styles.group}
      />
      <Text style={styles.helper}>
        If you change your email or mobile number, we’ll ask you to verify it again.
      </Text>
      <LabeledField
        ref={employeeIdRef}
        label="Employee ID (optional)"
        value={employeeId}
        onChangeText={setEmployeeId}
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="done"
        containerStyle={styles.group}
      />

      <View style={styles.actions}>
        {submitError ? (
          <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {submitError}
          </Text>
        ) : null}
        <Button label="Save and try again" onPress={onSave} loading={busy} />
        <InlineLink
          prompt="Still having trouble?"
          linkLabel="Contact support"
          textStyle={typography.bodySm}
          promptStyle={styles.linkPrompt}
          linkStyle={styles.linkLabel}
          onPress={() => router.push('/contact-support')}
          style={styles.link}
        />
      </View>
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: spacing.md,
    marginTop: SUBTITLE_TO_FIELDS,
  },
  half: { flex: 1 },
  group: { marginTop: FIELD_GROUP_GAP },
  helper: { ...typography.helper, color: colors.textSecondary, marginTop: FIELD_TO_HELPER },
  actions: {
    marginTop: 'auto',
    paddingTop: FIELDS_TO_CTA,
    marginBottom: LINK_BOTTOM_GAP - designSafeArea.bottom,
  },
  submitError: { ...typography.caption, color: colors.textError, marginBottom: spacing.md },
  link: { marginTop: CTA_TO_LINK },
  linkPrompt: { color: colors.textSecondary },
  linkLabel: { ...typography.bodySmStrong, color: colors.bgBrand },
});
