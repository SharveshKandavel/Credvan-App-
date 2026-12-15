import { useCallback } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, Stack, useFocusEffect } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { SummaryRow } from '@/components/cashout/SummaryRow';
import { Screen } from '@/components/Screen';
import {
  colors,
  designSafeArea,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useCashOutDraft } from '@/hooks/useCashOutDraft';
import { estimatedArrival, feeCents, METHOD_LABEL } from '@/lib/cashout';
import { formatCents } from '@/lib/money';

const illustration = require('@/assets/images/illustration-transfer-requested.png');

// Figma "Cash out — Transfer requested" (338:129)
const ILLUSTRATION_TOP = scale(72);
const ILLUSTRATION_OVERLAP = scale(-22); // heading (230) starts above the illustration's end (252)
const HEADING_TO_SUBTITLE = scale(18);
const SUBTITLE_TO_SUMMARY = scale(48);
const SUMMARY_PAD_TOP = scale(24);
const SUMMARY_PAD_LEFT = scale(20);
const SUMMARY_PAD_RIGHT = scale(40);
const SUMMARY_ROW_GAP = scale(23);
const SUMMARY_MIN_HEIGHT = scale(210);
const CTA_BOTTOM_GAP = scale(98);

export default function CashOutRequestedScreen() {
  const { amountCents, method, payoutAccount } = useCashOutDraft();

  // Android's back button would otherwise reopen the confirm step of a transfer that's already
  // requested; send people home instead (iOS swipe-back is disabled below).
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        router.dismissTo('/home');
        return true;
      });
      return () => subscription.remove();
    }, []),
  );

  if (amountCents <= 0 || !method) return <Redirect href="/home" />;

  const fee = feeCents(method);
  const bank = payoutAccount
    ? `${payoutAccount.institutionName} •••• ${payoutAccount.mask}`
    : 'your bank account';

  return (
    <Screen scroll>
      {/* The transfer is already requested; swiping back would re-open the confirm step. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Image
        source={illustration}
        style={styles.illustration}
        contentFit="contain"
        accessible={false}
        accessibilityIgnoresInvertColors
      />
      <Text style={styles.heading} accessibilityRole="header">
        Your transfer is on its way
      </Text>
      <Text style={styles.subtitle}>
        {`Your ${formatCents(amountCents)} transfer to ${bank} has been requested.`}
      </Text>

      <View style={styles.summary}>
        <SummaryRow variant="summary" label="Amount" value={formatCents(amountCents)} />
        <SummaryRow variant="summary" label="Transfer method" value={METHOD_LABEL[method]} />
        <SummaryRow variant="summary" label="Fee" value={fee === 0 ? 'Free' : formatCents(fee)} />
        <SummaryRow variant="summary" label="Estimated arrival" value={estimatedArrival(method)} />
      </View>

      <Button label="Back to Home" onPress={() => router.dismissTo('/home')} style={styles.cta} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: {
    ...sizes.transferIllustration,
    alignSelf: 'center',
    marginTop: ILLUSTRATION_TOP - designSafeArea.top,
    marginBottom: ILLUSTRATION_OVERLAP,
  },
  heading: { ...typography.heading, color: colors.textPrimary, textAlign: 'center' },
  subtitle: {
    ...typography.link,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: HEADING_TO_SUBTITLE,
    paddingHorizontal: spacing.md,
  },
  summary: {
    marginTop: SUBTITLE_TO_SUMMARY,
    minHeight: SUMMARY_MIN_HEIGHT,
    paddingTop: SUMMARY_PAD_TOP,
    paddingBottom: SUMMARY_PAD_TOP,
    paddingLeft: SUMMARY_PAD_LEFT,
    paddingRight: SUMMARY_PAD_RIGHT,
    rowGap: SUMMARY_ROW_GAP,
    borderRadius: radii.card,
    backgroundColor: colors.bgApp,
  },
  cta: { marginTop: 'auto', paddingTop: spacing.gutter, marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom },
});
