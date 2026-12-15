import { useRef, useState, type RefObject } from 'react';
import { Keyboard, StyleSheet, Text, View, type TextInput } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Checkbox } from '@/components/Checkbox';
import { InlineLink } from '@/components/InlineLink';
import { Screen } from '@/components/Screen';
import { PasswordChecklist } from '@/components/PasswordChecklist';
import { TextField } from '@/components/TextField';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { AuthFailure, signUp } from '@/lib/auth';
import { EMAIL_CONFIRMATION } from '@/lib/constants';
import {
  emailError,
  formatUsPhoneInput,
  normalizeUsPhone,
  passwordError,
  phoneError,
  requiredError,
} from '@/lib/onboarding';

const eyeIcon = require('@/assets/icons/eye.svg');
const eyeOffIcon = require('@/assets/icons/eye-off.svg');

type Field = 'firstName' | 'lastName' | 'email' | 'phone' | 'password';

// Figma "ONB 04 — Create Account" (203:17) vertical rhythm, loosened for phones:
// Figma's 7pt header→field gap and 10pt legal copy read as cramped on device.
const HEADER_TOP = scale(64);
const HEADER_TO_FIELDS = spacing.gutter; // Figma 7
const FIELD_GAP = scale(12); // Figma 10
const PASSWORD_TO_HELPER = scale(10); // Figma 12, so the hint reads as part of the field
const HELPER_TO_CONSENT = spacing.gutter; // Figma 26

export default function CreateAccountScreen() {
  const { setDetails } = useSignupDraft();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [eSignConsent, setESignConsent] = useState(false);
  const [termsConsent, setTermsConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  // Errors appear once a field has been left, then update live as it is corrected.
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    firstName: false,
    lastName: false,
    email: false,
    phone: false,
    password: false,
  });
  const touch = (field: Field) => () => setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

  const firstNameRef = useRef<TextInput>(null);
  const lastNameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const employeeIdRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const errors: Record<Field, string | undefined> = {
    firstName: requiredError(firstName, 'first name'),
    lastName: requiredError(lastName, 'last name'),
    email: emailError(email),
    phone: phoneError(phone),
    password: passwordError(password),
  };
  const shown = (field: Field) => (touched[field] ? errors[field] : undefined);

  const [consentMissing, setConsentMissing] = useState(false);
  const fieldRefs: Record<Field, RefObject<TextInput | null>> = {
    firstName: firstNameRef,
    lastName: lastNameRef,
    email: emailRef,
    phone: phoneRef,
    password: passwordRef,
  };

  const onContinue = async () => {
    if (busy) return;
    // Never leave a dead button: reveal every problem, move to the first one, say what's missing.
    const firstInvalid = (Object.keys(errors) as Field[]).find((f) => errors[f]);
    if (firstInvalid || !eSignConsent || !termsConsent) {
      setTouched({ firstName: true, lastName: true, email: true, phone: true, password: true });
      setConsentMissing(!eSignConsent || !termsConsent);
      if (firstInvalid) fieldRefs[firstInvalid].current?.focus();
      return;
    }
    Keyboard.dismiss();
    const details = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: normalizeUsPhone(phone),
      employeeId: employeeId.trim(),
    };
    setBusy(true);
    setSubmitError(undefined);
    setConsentMissing(false);
    try {
      // Creates the auth user and emails the 6-digit code; the password never leaves this screen.
      await signUp(details, password);
      setDetails(details);
      router.push(EMAIL_CONFIRMATION === 'link' ? '/verify/check-email' : '/verify');
    } catch (e) {
      setSubmitError(e instanceof AuthFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll avoidKeyboard>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Create your account
        </Text>
        <Text style={styles.subtitle}>
          Enter your details as they appear in your employer’s payroll records.
        </Text>
      </View>

      <View style={styles.fields}>
        <TextField
          ref={firstNameRef}
          placeholder="First name"
          value={firstName}
          onChangeText={setFirstName}
          onBlur={touch('firstName')}
          error={shown('firstName')}
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="next"
          onSubmitEditing={() => lastNameRef.current?.focus()}
        />
        <TextField
          ref={lastNameRef}
          placeholder="Last name"
          value={lastName}
          onChangeText={setLastName}
          onBlur={touch('lastName')}
          error={shown('lastName')}
          autoCapitalize="words"
          autoComplete="family-name"
          textContentType="familyName"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <TextField
          ref={emailRef}
          placeholder="Email address"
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
        />
        <TextField
          ref={phoneRef}
          placeholder="Mobile number"
          value={phone}
          onChangeText={(v) => setPhone(formatUsPhoneInput(v))}
          onBlur={touch('phone')}
          error={shown('phone')}
          autoComplete="tel"
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          returnKeyType="next"
          onSubmitEditing={() => employeeIdRef.current?.focus()}
        />
        <TextField
          ref={employeeIdRef}
          placeholder="Employee ID (if applicable)"
          value={employeeId}
          onChangeText={setEmployeeId}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <TextField
          ref={passwordRef}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          onBlur={touch('password')}
          error={shown('password')}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          action={{
            icon: showPassword ? eyeOffIcon : eyeIcon,
            accessibilityLabel: showPassword ? 'Hide password' : 'Show password',
            onPress: () => setShowPassword((v) => !v),
            state: { selected: showPassword },
          }}
        />
      </View>

      {password === '' && !touched.password ? (
        <Text style={styles.helper}>
          Password must contain at least 12 characters, one uppercase letter, one lowercase letter,
          one number, and one special character.
        </Text>
      ) : (
        <View style={styles.checklist}>
          <PasswordChecklist password={password} showErrors={touched.password} />
        </View>
      )}

      <View style={styles.consents}>
        <Checkbox
          checked={eSignConsent}
          onChange={(v) => {
            setESignConsent(v);
            if (v && termsConsent) setConsentMissing(false);
          }}
          labelStyle={styles.consentLabel}
          label="By checking this box, I have read and agree to the Credvan E-Sign Disclosures."
        />
        <Checkbox
          checked={termsConsent}
          onChange={(v) => {
            setTermsConsent(v);
            if (v && eSignConsent) setConsentMissing(false);
          }}
          labelStyle={styles.consentLabel}
          label="By checking this box, I agree to the Credvan Privacy Policy, Credvan Program Terms and Conditions, including the Arbitration Agreement, and Credvan EFTA Disclosures and Additional Terms."
        />
      </View>

      <View style={styles.actions}>
        {consentMissing && !submitError ? (
          <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
            Check both boxes above to agree to the disclosures and terms, then continue.
          </Text>
        ) : null}
        {submitError ? (
          <Text style={styles.submitError} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {submitError}
          </Text>
        ) : null}
        <Button label="Continue" onPress={onContinue} loading={busy} />
        <InlineLink
          prompt="Already have an account?"
          linkLabel="Sign in"
          textStyle={typography.bodySm}
          onPress={() => router.push('/sign-in')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: HEADER_TOP - designSafeArea.top, rowGap: spacing.xs },
  title: { ...typography.title, color: colors.textPrimary },
  subtitle: { ...typography.bodySm, color: colors.textSecondary }, // Figma 13/18
  fields: { marginTop: HEADER_TO_FIELDS, rowGap: FIELD_GAP },
  // Figma sets the hint and consents at 10/14, too small to read on a phone, so 12/18.
  helper: { ...typography.helper, color: colors.textSecondary, marginTop: PASSWORD_TO_HELPER },
  checklist: { marginTop: PASSWORD_TO_HELPER },
  consents: { marginTop: HELPER_TO_CONSENT, rowGap: spacing.md },
  consentLabel: typography.helper,
  submitError: { ...typography.caption, color: colors.textError, textAlign: 'center' },
  actions: {
    marginTop: 'auto',
    paddingTop: spacing.gutter,
    marginBottom: spacing.gutter, // Figma 80 from the frame edge; the form scrolls, so keep it tight
    rowGap: spacing.md,
  },
});
