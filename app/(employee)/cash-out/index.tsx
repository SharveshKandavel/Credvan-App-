import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { FlowHeader } from '@/components/FlowHeader';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import {
  borders,
  colors,
  designSafeArea,
  fontScaleCap,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useCashOutDraft } from '@/hooks/useCashOutDraft';
import { centsFromDigits, formatCents } from '@/lib/money';

// Figma "Cash out — Amount" (338:19)
const HEADING_TO_SUBTITLE = scale(4);
const SUBTITLE_TO_FIELD = scale(24);
const FIELD_TO_LINK = scale(22);
const CTA_BOTTOM_GAP = scale(98); // 874 − 776

export default function CashOutAmountScreen() {
  const { availableCents, amountCents, setAmountCents, loading } = useCashOutDraft();
  const [overLimit, setOverLimit] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const formatted = formatCents(amountCents);

  const onChangeText = (text: string) => {
    const digits = text.replace(/\D/g, '').replace(/^0+/, '');
    setOverLimit(digits !== '' && Number(digits) > availableCents);
    setAmountCents(centsFromDigits(text, availableCents));
  };

  const canContinue = amountCents > 0 && amountCents <= availableCents;
  const checking = loading && availableCents === 0;
  const nothingAvailable = !loading && availableCents <= 0;

  return (
    <Screen scroll avoidKeyboard>
      <FlowHeader
        title="Cash out"
        tone="brand"
        onHelp={() => router.push('/settings/help')}
        onClose={() => router.dismissTo('/home')}
      />

      <Text style={styles.heading} accessibilityRole="header">
        How much would you like to access?
      </Text>
      <Text style={styles.available} accessibilityLiveRegion="polite">
        {checking
          ? 'Checking your balance…'
          : `Available to cash out: ${formatCents(availableCents)}`}
      </Text>

      {/* Tapping anywhere in the box focuses the field. */}
      <Pressable
        accessible={false}
        onPress={() => inputRef.current?.focus()}
        style={[styles.field, overLimit && styles.fieldError]}
      >
        <TextInput
          ref={inputRef}
          accessibilityLabel="Amount to cash out"
          accessibilityHint={`Up to ${formatCents(availableCents)}`}
          value={formatted}
          onChangeText={onChangeText}
          keyboardType="number-pad"
          editable={!nothingAvailable}
          maxFontSizeMultiplier={fontScaleCap.chrome}
          numberOfLines={1}
          autoFocus
          // Digits are entered right-to-left (ATM style), so the cursor always sits at the end.
          selection={{ start: formatted.length, end: formatted.length }}
          cursorColor={colors.bgBrand}
          selectionColor={colors.bgBrand}
          style={[styles.amount, amountCents === 0 && styles.amountEmpty]}
        />
      </Pressable>
      {amountCents > 0 && !overLimit ? (
        <Text style={styles.remaining} accessibilityLiveRegion="polite">
          {`${formatCents(availableCents - amountCents)} will stay available.`}
        </Text>
      ) : null}
      {overLimit ? (
        <Text style={styles.error} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {`You can cash out up to ${formatCents(availableCents)}. We’ve entered the most you can take.`}
        </Text>
      ) : null}
      {nothingAvailable ? (
        <Text style={styles.empty}>
          There’s nothing to cash out yet. Earnings become available after you work a shift.
        </Text>
      ) : (
        <TextLink
          label="Use full available amount"
          onPress={() => {
            setOverLimit(false);
            setAmountCents(availableCents);
          }}
          textStyle={typography.bodySmStrong}
          style={styles.full}
        />
      )}

      <Button
        label="Cash out"
        onPress={() => router.push('/cash-out/timing')}
        accessibilityHint="Next, choose when your money arrives"
        disabled={!canContinue}
        style={styles.cta}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.heading, color: colors.bgBrand },
  available: { ...typography.bodySmStrong, color: colors.bgBrand, marginTop: HEADING_TO_SUBTITLE },
  field: {
    minHeight: sizes.amountField,
    marginTop: SUBTITLE_TO_FIELD,
    borderRadius: radii.shiftCard,
    borderWidth: borders.regular,
    borderColor: colors.bgBrand,
    backgroundColor: colors.bgSurface,
    justifyContent: 'center',
  },
  fieldError: { borderColor: colors.textError },
  amount: {
    ...typography.amountInput,
    color: colors.bgBrand,
    textAlign: 'center',
    paddingVertical: 0,
    paddingHorizontal: spacing.md,
  },
  amountEmpty: { color: colors.textSecondary },
  error: { ...typography.caption, color: colors.textError, marginTop: spacing.xs },
  remaining: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' },
  empty: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md },
  full: { marginTop: FIELD_TO_LINK, alignSelf: 'center' },
  cta: { marginTop: 'auto', marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom },
});
