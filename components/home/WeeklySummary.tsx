import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { borders, colors, fontScaleCap, radii, shadows, spacing, typography } from '@/constants/theme';
import { formatCents } from '@/lib/money';

type WeeklySummaryProps = { hoursWorked: number; grossCents: number };

/** Hours as "32.5 hrs" — one decimal at most, no trailing ".0". */
function formatHours(hours: number): string {
  return `${Math.round(hours * 10) / 10} hrs`;
}

/** "This week card" (Figma 306:50): hours worked and estimated gross pay side by side. */
export const WeeklySummary = memo(function WeeklySummary({ hoursWorked, grossCents }: WeeklySummaryProps) {
  return (
    <View style={styles.card}>
      <View style={styles.column} accessible accessibilityLabel={`This week, ${formatHours(hoursWorked)}`}>
        <Text style={styles.label}>THIS WEEK</Text>
        <Text style={styles.value} maxFontSizeMultiplier={fontScaleCap.chrome}>
          {formatHours(hoursWorked)}
        </Text>
      </View>
      <View style={styles.divider} />
      <View
        style={styles.column}
        accessible
        accessibilityLabel={`Estimated gross pay, ${formatCents(grossCents)}`}
      >
        <Text style={styles.label}>EST. GROSS PAY</Text>
        <Text
          style={styles.value}
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={fontScaleCap.chrome}
        >
          {formatCents(grossCents)}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgAccent,
    ...shadows.card,
  },
  column: { flex: 1, rowGap: 4 },
  label: { ...typography.microSemibold, color: colors.bgBrand },
  value: { ...typography.stat, color: colors.bgBrand },
  divider: { alignSelf: 'stretch', width: borders.thin, minHeight: 50, backgroundColor: colors.bgBrand, opacity: 0.2 },
});
