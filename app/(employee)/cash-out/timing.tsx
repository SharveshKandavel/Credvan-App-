import { StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';

import { Button } from '@/components/Button';
import { TimingOption } from '@/components/cashout/TimingOption';
import { FlowHeader } from '@/components/FlowHeader';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { useCashOutDraft } from '@/hooks/useCashOutDraft';
import { estimatedArrival, EXPRESS_FEE_CENTS } from '@/lib/cashout';
import { formatCents } from '@/lib/money';

const landmarkIcon = require('@/assets/icons/landmark.svg');
const timerIcon = require('@/assets/icons/timer.svg');

// Figma "Cash out — Timing" (338:31 / 338:51 / 338:71)
const HEADING_TO_OPTIONS = scale(22);
const OPTIONS_TO_NOTE = scale(32);
const NOTE_TO_TERMS = scale(18);
const CTA_BOTTOM_GAP = scale(98);

export default function CashOutTimingScreen() {
  const { amountCents, method, setMethod } = useCashOutDraft();

  // Deep link / reload with no amount entered: start over.
  if (amountCents <= 0) return <Redirect href="/cash-out" />;

  return (
    <Screen scroll>
      <FlowHeader title="Cash out" onClose={() => router.dismissTo('/home')} />

      <Text style={styles.heading} accessibilityRole="header">
        Choose when your money arrives
      </Text>

      <View style={styles.options} accessibilityRole="radiogroup">
        <TimingOption
          icon={landmarkIcon}
          title="Standard"
          detail={`Estimated arrival: ${estimatedArrival('standard')}`}
          fee="Free"
          selected={method === 'standard'}
          onPress={() => setMethod('standard')}
        />
        <TimingOption
          icon={timerIcon}
          title="Express"
          detail={`Estimated arrival: ${estimatedArrival('express')}`}
          fee={formatCents(EXPRESS_FEE_CENTS)}
          selected={method === 'express'}
          onPress={() => setMethod('express')}
        />
      </View>

      <Text style={styles.note}>
        Arrival times vary by bank. Transfer restrictions and applicable fees are outlined in the
        Credvan Terms.
      </Text>
      <TextLink
        label="Credvan Terms"
        onPress={() => router.push('/settings/documents/terms')}
        textStyle={typography.labelRelaxed}
        style={styles.terms}
      />

      <Button
        label="Continue"
        onPress={() => router.push('/cash-out/confirm')}
        accessibilityHint={method ? undefined : 'Choose Standard or Express first'}
        disabled={!method}
        disabledAppearance="gray"
        style={styles.cta}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.heading, color: colors.textPrimary },
  options: { marginTop: HEADING_TO_OPTIONS, rowGap: spacing.md },
  note: { ...typography.captionRelaxed, color: colors.textSecondary, marginTop: OPTIONS_TO_NOTE },
  terms: { marginTop: NOTE_TO_TERMS },
  cta: { marginTop: 'auto', marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom },
});
