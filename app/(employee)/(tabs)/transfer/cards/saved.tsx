import { StyleSheet, Text } from 'react-native';
import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { formButtonStyle } from '@/components/transfer/formButton';
import { TabScreen } from '@/components/transfer/TabScreen';
import { colors, designSafeArea, scale, sizes, spacing, typography } from '@/constants/theme';
import { useHardwareBackTo } from '@/hooks/useHardwareBackTo';
import { useDebitCard } from '@/lib/debitCards';

const circleCheck = require('@/assets/icons/transfer/circle-check.svg');

// Figma "Debit cards — Saved" (533:177): content starts at y=126, below an empty header.
const CONTENT_TOP = Math.max(scale(126) - designSafeArea.top, spacing.xl * 2);
const BLOCK_GAP = spacing.xl;

export default function CardSavedScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  useHardwareBackTo('/transfer/cards');
  const card = useDebitCard();

  // Nothing was saved (reload / deep link): back to the card list.
  if (!card) return <Redirect href="/transfer/cards" />;

  return (
    <TabScreen contentStyle={styles.content}>
      {/* The card is saved; swiping back would reopen the form. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Image source={circleCheck} style={styles.check} accessible={false} accessibilityIgnoresInvertColors />
      <Text style={styles.heading} accessibilityRole="header">
        {mode === 'update' ? 'Your debit card is updated' : 'Your debit card is added'}
      </Text>
      <Text style={styles.lead}>{`${card.brand} •••• ${card.last4} is ready for eligible cash-outs.`}</Text>
      <Button label="Done" onPress={() => router.dismissTo('/transfer/cards')} style={formButtonStyle} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: CONTENT_TOP, rowGap: BLOCK_GAP },
  check: { width: sizes.iconXlLg, height: sizes.iconXlLg },
  heading: { ...typography.confirmHeading, color: colors.bgBrand },
  lead: { ...typography.body15, color: colors.bgBrand },
});
