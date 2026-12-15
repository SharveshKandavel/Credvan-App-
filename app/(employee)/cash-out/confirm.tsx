import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';

import { Button } from '@/components/Button';
import { SummaryRow } from '@/components/cashout/SummaryRow';
import { FlowHeader } from '@/components/FlowHeader';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import {
  borders,
  colors,
  designSafeArea,
  radii,
  scale,
  spacing,
  typography,
} from '@/constants/theme';
import { useCashOutDraft } from '@/hooks/useCashOutDraft';
import {
  CashOutFailure,
  estimatedArrival,
  feeCents,
  requestCashOut,
} from '@/lib/cashout';
import { formatCents } from '@/lib/money';

// Figma "Cash out — Confirm Standard / Express" (338:91 / 338:110)
const HEADING_TO_BANK = scale(56);
const BANK_TO_RECEIPT = scale(24);
const RECEIPT_TO_ARRIVAL = scale(32);
const ARRIVAL_TO_TERMS = scale(24);
const CARD_PAD = scale(20);
const RECEIPT_PAD_TOP = scale(24);
const RECEIPT_ROW_GAP = scale(20);
const RECEIPT_PAD_RIGHT = scale(40); // Figma's rows stop 40pt from the card edge
const CTA_BOTTOM_GAP = scale(98);

export default function CashOutConfirmScreen() {
  const { amountCents, method, availableCents, payoutAccount, idempotencyKey } = useCashOutDraft();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (amountCents <= 0) return <Redirect href="/cash-out" />;
  if (!method) return <Redirect href="/cash-out/timing" />;

  const fee = feeCents(method);
  const total = amountCents + fee;
  const bank = payoutAccount
    ? `${payoutAccount.institutionName} •••• ${payoutAccount.mask}`
    : 'No bank account linked';
  const stale = amountCents > availableCents;
  const canConfirm = !busy && !!payoutAccount && !stale;

  const onConfirm = async () => {
    if (!canConfirm) return;
    setBusy(true);
    setError(undefined);
    try {
      await requestCashOut({ amountCents, method, idempotencyKey });
      router.replace('/cash-out/done');
    } catch (e) {
      setError(e instanceof CashOutFailure ? e.message : 'Something went wrong. Try again.');
      // Not released on success: the screen is being replaced and a second tap must not re-send.
      setBusy(false);
    }
  };

  const problem = stale
    ? 'Your available balance changed. Go back and enter a new amount.'
    : !payoutAccount
      ? 'Link a bank account in Transfer to cash out.'
      : error;

  return (
    <Screen scroll>
      <FlowHeader title="Cash out" onClose={() => router.dismissTo('/home')} />

      <Text style={styles.heading} accessibilityRole="header">
        Review your transfer
      </Text>

      <View style={styles.bank} accessible accessibilityLabel={`Transfer to ${bank}`}>
        <Text style={styles.bankLabel}>Transfer to</Text>
        <Text style={styles.bankName} numberOfLines={2}>
          {bank}
        </Text>
      </View>

      <View style={styles.receipt}>
        <SummaryRow label="Cash-out amount" value={formatCents(amountCents)} />
        <SummaryRow
          label={method === 'express' ? 'Express transfer fee' : 'Standard transfer'}
          value={fee === 0 ? 'Free' : formatCents(fee)}
        />
        <View style={styles.divider} />
        <SummaryRow variant="total" label="Total" value={formatCents(total)} />
      </View>

      <Text style={styles.arrival}>{`Estimated arrival: ${estimatedArrival(method)}`}</Text>
      <TextLink
        label="Credvan Terms"
        onPress={() => router.push('/settings/documents/terms')}
        textStyle={typography.labelRelaxed}
        style={styles.terms}
      />

      <View style={styles.cta}>
        {problem ? (
          <Text style={styles.problem} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {problem}
          </Text>
        ) : null}
        {stale ? (
          <TextLink label="Change amount" onPress={() => router.dismissTo('/cash-out')} style={styles.fix} />
        ) : !payoutAccount ? (
          <TextLink label="Go to Transfer" onPress={() => router.navigate('/transfer')} style={styles.fix} />
        ) : null}
        <Button
          label={error ? 'Try again' : 'Confirm cash out'}
          accessibilityHint={`Sends ${formatCents(amountCents)} to ${bank}`}
          onPress={onConfirm}
          loading={busy}
          disabled={!canConfirm}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.heading, color: colors.textPrimary },
  bank: {
    marginTop: HEADING_TO_BANK,
    padding: CARD_PAD,
    rowGap: spacing.xs,
    borderRadius: radii.card,
    backgroundColor: colors.bgApp,
  },
  bankLabel: { ...typography.helper, color: colors.textSecondary },
  bankName: { ...typography.rowStrong, color: colors.textPrimary },
  receipt: {
    marginTop: BANK_TO_RECEIPT,
    paddingTop: RECEIPT_PAD_TOP,
    paddingBottom: scale(35),
    paddingLeft: CARD_PAD - borders.thin,
    paddingRight: RECEIPT_PAD_RIGHT - borders.thin,
    rowGap: RECEIPT_ROW_GAP,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  divider: { height: borders.thin, backgroundColor: colors.borderDefault },
  arrival: { ...typography.bodySmStrong, color: colors.textPrimary, marginTop: RECEIPT_TO_ARRIVAL },
  terms: { marginTop: ARRIVAL_TO_TERMS },
  cta: { marginTop: 'auto', paddingTop: spacing.gutter, marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom },
  fix: { marginBottom: spacing.xs },
  problem: { ...typography.caption, color: colors.textError, marginBottom: spacing.xs },
});
