import { forwardRef, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { BackHeader } from '@/components/transfer/BackHeader';
import { formButtonStyle } from '@/components/transfer/formButton';
import { TabScreen } from '@/components/transfer/TabScreen';
import { borders, colors, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import {
  CARD_MESSAGES,
  checkCard,
  detectBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  formatSavedExpiry,
  saveCardWithProvider,
  setDebitCard,
  toSavedCard,
  useDebitCard,
  type CardDraft,
} from '@/lib/debitCards';

// Figma "Debit cards — Card information" (533:176) and its states (533:1009)
const HEADER_GAP = spacing.md;
const BLOCK_GAP = spacing.gutter;
const FORM_PAD = spacing.xl;
const FIELD_GAP = spacing.md;
const LABEL_GAP = spacing.xs;
const FIELD_PAD_X = scale(14);

export default function CardInformationScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const existing = useDebitCard();
  const updating = mode === 'update';
  const [draft, setDraft] = useState<CardDraft>({ number: '', expiry: '', cvc: '', zip: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const expiryRef = useRef<TextInput>(null);
  const cvcRef = useRef<TextInput>(null);
  const zipRef = useRef<TextInput>(null);

  // "Update" with nothing to update (reload / deep link): treat it as adding.
  if (updating && !existing) return <Redirect href={{ pathname: '/transfer/cards/add', params: { mode: 'add' } }} />;

  const set = (key: keyof CardDraft) => (value: string) => setDraft((d) => ({ ...d, [key]: value }));
  const check = checkCard(draft);
  const problem = check === 'invalid' || check === 'expired' || check === 'unsupported' ? CARD_MESSAGES[check] : null;
  const canSave = check === 'valid' && !saving;
  const cvcMax = detectBrand(draft.number) === 'Amex' ? 4 : 3;

  const onSave = async () => {
    if (!canSave) return;
    const card = toSavedCard(draft);
    if (!card) return;
    setSaving(true);
    setSaveError(undefined);
    Keyboard.dismiss();
    try {
      await saveCardWithProvider();
      setDebitCard(card);
      router.replace({ pathname: '/transfer/cards/saved', params: { mode: updating ? 'update' : 'add' } });
    } catch {
      // Keep everything they typed so a retry is one tap.
      setSaveError('We couldn’t save your card. Check your connection, then try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <TabScreen contentStyle={styles.content}>
      <BackHeader title="" gap={HEADER_GAP} />

      <View style={styles.titleBlock}>
        <Text style={styles.title} accessibilityRole="header">
          {updating ? 'Update debit card' : 'Add debit card'}
        </Text>
        <Text style={styles.subtitle}>Enter the debit card you want to use for cash-outs.</Text>
      </View>

      {updating && existing ? (
        <View accessible style={styles.existing}>
          <Text style={styles.existingText}>{`Existing card: ${existing.brand} •••• ${existing.last4}`}</Text>
          <Text style={styles.existingText}>{`Expires ${formatSavedExpiry(existing)}`}</Text>
        </View>
      ) : null}

      {/* Stand-ins for the payment provider's secure fields; values stay in this component only. */}
      <View style={styles.form}>
        <Text style={styles.formLabel}>Payment-provider fields</Text>
        <Field
          label="Card number"
          value={formatCardNumber(draft.number)}
          onChangeText={(v) => {
            const digits = digitsOnly(v).slice(0, 16);
            set('number')(digits);
            // Jump ahead once the number is complete.
            if (digits.length === (detectBrand(digits) === 'Amex' ? 15 : 16)) expiryRef.current?.focus();
          }}
          returnKeyType="next"
          onSubmitEditing={() => expiryRef.current?.focus()}
          keyboardType="number-pad"
          autoComplete="cc-number"
          textContentType="creditCardNumber"
          maxLength={19}
        />
        <Field
          ref={expiryRef}
          label="Expiration date"
          hint="Month and year, like 03/2031"
          value={draft.expiry}
          onChangeText={(v) => {
            const next = formatExpiry(v);
            set('expiry')(next);
            if (next.length >= 7) cvcRef.current?.focus();
          }}
          returnKeyType="next"
          onSubmitEditing={() => cvcRef.current?.focus()}
          keyboardType="number-pad"
          autoComplete="cc-exp"
          maxLength={7}
        />
        <Field
          ref={cvcRef}
          label="Security code"
          value={draft.cvc}
          onChangeText={(v) => {
            const digits = digitsOnly(v).slice(0, cvcMax);
            set('cvc')(digits);
            if (digits.length === cvcMax) zipRef.current?.focus();
          }}
          returnKeyType="next"
          onSubmitEditing={() => zipRef.current?.focus()}
          keyboardType="number-pad"
          autoComplete="cc-csc"
          secureTextEntry
          maxLength={cvcMax}
        />
        <Field
          ref={zipRef}
          label="Billing ZIP code"
          returnKeyType="done"
          value={draft.zip}
          onChangeText={(v) => set('zip')(digitsOnly(v).slice(0, 5))}
          keyboardType="number-pad"
          autoComplete="postal-code"
          textContentType="postalCode"
          maxLength={5}
        />
      </View>

      {problem || saveError ? (
        <Text style={styles.problem} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {saveError ?? problem}
        </Text>
      ) : null}

      {canSave ? (
        <Button label="Save card" onPress={onSave} style={formButtonStyle} />
      ) : (
        // Disabled ("Incomplete" / "Saving" in Figma): flat grey, no press feedback.
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel="Save card"
          accessibilityHint={saving ? undefined : problem ? 'Fix the card details first' : 'Fill in all four card fields first'}
          accessibilityState={{ disabled: true, busy: saving }}
          style={styles.disabledButton}
        >
          {saving ? (
            <ActivityIndicator color={colors.textSecondary} accessibilityLabel="Saving card" />
          ) : (
            <Text style={styles.disabledLabel}>Save card</Text>
          )}
        </View>
      )}
    </TabScreen>
  );
}

type FieldProps = Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'keyboardType' | 'autoComplete' | 'textContentType' | 'secureTextEntry' | 'maxLength'
> &
  Pick<TextInputProps, 'returnKeyType' | 'onSubmitEditing'> & { label: string; hint?: string };

const Field = forwardRef<TextInput, FieldProps>(function Field({ label, hint, ...input }, ref) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholder={label}
        placeholderTextColor={colors.textSecondary}
        autoCorrect={false}
        style={styles.input}
        {...input}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  content: { rowGap: BLOCK_GAP },
  titleBlock: { rowGap: spacing.xs },
  title: { ...typography.heading, color: colors.bgBrand },
  subtitle: { ...typography.link, color: colors.textSecondary },
  existing: { rowGap: 0 },
  existingText: { ...typography.bodySmStrong, color: colors.bgBrand },
  form: {
    padding: FORM_PAD,
    rowGap: FIELD_GAP,
    borderRadius: radii.cardLg,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  formLabel: { ...typography.labelRelaxed, lineHeight: typography.caption.lineHeight, color: colors.bgBrand },
  field: { rowGap: LABEL_GAP },
  fieldLabel: { ...typography.captionMedium, color: colors.textPrimary },
  input: {
    ...typography.body15,
    minHeight: Math.max(sizes.fieldCard, sizes.touchTarget),
    paddingHorizontal: FIELD_PAD_X,
    paddingVertical: spacing.xxs * 2,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
  },
  problem: { ...typography.label, color: colors.statusDanger },
  disabledButton: {
    ...formButtonStyle,
    backgroundColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledLabel: { ...typography.bookingCta, color: colors.textSecondary, textAlign: 'center' },
});
