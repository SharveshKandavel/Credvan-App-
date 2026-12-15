import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { colors, fontScaleCap, radii, scale, shadows, sizes, spacing, typography } from '@/constants/theme';
import { formatCents, percentOf } from '@/lib/money';

type EarningsCardProps = {
  earnedCents: number;
  availableCents: number;
  withdrawnCents: number;
  eligibleCents: number;
  onCashOut: () => void;
};

/** "Available earnings card" (Figma 306:24): this period's earnings and the cash-out entry. */
export const EarningsCard = memo(function EarningsCard({
  earnedCents,
  availableCents,
  withdrawnCents,
  eligibleCents,
  onCashOut,
}: EarningsCardProps) {
  const remainingPercent = percentOf(availableCents, eligibleCents);
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>Earned this pay period</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{formatCents(earnedCents)}</Text>
        </View>
      </View>

      <Text
        style={styles.amount}
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={fontScaleCap.chrome}
        accessibilityLabel={`${formatCents(availableCents)} available to cash out`}
      >
        {formatCents(availableCents)}
      </Text>
      <Text style={styles.availableLabel} accessible={false}>AVAILABLE TO CASH OUT</Text>

      <View style={styles.progress}>
        <View
          style={styles.track}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Share of eligible earnings still available"
          accessibilityValue={{ min: 0, max: 100, now: remainingPercent }}
        >
          <View style={[styles.fill, { width: `${remainingPercent}%` }]} />
        </View>
        <View style={styles.progressLabels}>
          <Text style={styles.remaining}>{`${remainingPercent}% remaining`}</Text>
          <Text style={styles.withdrawn}>{`${formatCents(withdrawnCents)} withdrawn`}</Text>
        </View>
      </View>

      <Text style={styles.total}>{`${formatCents(eligibleCents)} total eligible for access`}</Text>

      {availableCents <= 0 ? (
        <Text style={styles.hint}>
          Nothing to cash out yet. Your earnings show up here after you work a shift.
        </Text>
      ) : null}
      <Button
        label="Cash out"
        accessibilityHint="Choose an amount and how fast you want it"
        onPress={onCashOut}
        disabled={availableCents <= 0}
        style={styles.button}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.xl,
    rowGap: spacing.sm,
    borderRadius: radii.cardLg,
    backgroundColor: colors.bgSurface,
    ...shadows.card,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { ...typography.captionMedium, color: colors.textSecondary, flexShrink: 1 },
  badge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(5),
    borderRadius: radii.full,
    backgroundColor: colors.bgAccentSubtle,
  },
  badgeText: { ...typography.badge, color: colors.bgBrand },
  amount: { ...typography.amountDisplay, color: colors.bgBrand },
  availableLabel: { ...typography.captionStrong, color: colors.bgBrand },
  progress: { rowGap: spacing.xs },
  track: {
    height: sizes.progressTrack,
    borderRadius: radii.full,
    backgroundColor: colors.bgAccentSubtle,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radii.full, backgroundColor: colors.bgBrand },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.xs },
  remaining: { ...typography.microSemibold, color: colors.bgBrand },
  withdrawn: { ...typography.microSemibold, color: colors.textSecondary, textAlign: 'right' },
  hint: { ...typography.caption, color: colors.textSecondary },
  total: { ...typography.micro, color: colors.textSecondary },
  // Figma "Button/Primary" on Home is a 16pt-radius rectangle, not the pill used on auth.
  button: { borderRadius: radii.button },
});
