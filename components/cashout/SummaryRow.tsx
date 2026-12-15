import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontScaleCap, spacing, typography } from '@/constants/theme';

type SummaryRowProps = {
  label: string;
  value: string;
  /**
   * 'receipt' = 14pt (confirm screen), 'total' = 15pt semibold both sides,
   * 'summary' = 13pt (transfer-requested card).
   */
  variant?: 'receipt' | 'total' | 'summary';
};

/** Label on the left, right-aligned value, used by the confirm and requested screens. */
export const SummaryRow = memo(function SummaryRow({ label, value, variant = 'receipt' }: SummaryRowProps) {
  const v = VARIANTS[variant];
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text
        maxFontSizeMultiplier={fontScaleCap.control}
        style={[v.label, { color: variant === 'total' ? colors.textPrimary : colors.textSecondary }]}
      >
        {label}
      </Text>
      <Text maxFontSizeMultiplier={fontScaleCap.control} style={[v.value, styles.value]}>
        {value}
      </Text>
    </View>
  );
});

const VARIANTS = {
  receipt: { label: typography.bodySm, value: typography.bodySmStrong },
  total: { label: typography.rowStrong, value: typography.rowStrong },
  summary: { label: typography.captionRelaxed, value: typography.labelRelaxed },
} as const;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', columnGap: spacing.md },
  value: { color: colors.textPrimary, textAlign: 'right', flexShrink: 1 },
});
