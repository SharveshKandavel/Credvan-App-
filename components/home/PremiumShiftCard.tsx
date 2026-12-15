import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  borders,
  colors,
  pressedOpacity,
  radii,
  scale,
  shadows,
  sizes,
  spacing,
  touchSlop,
  typography,
} from '@/constants/theme';
import { formatShiftWindow } from '@/lib/format';
import type { PremiumShift } from '@/lib/home';
import { formatCents, formatWholeDollars } from '@/lib/money';

type PremiumShiftCardProps = { shift: PremiumShift; onView: () => void };

const ACCENT_WIDTH = scale(5);
const CARD_MIN_HEIGHT = scale(168);

/** "Premium Shift card" (Figma 313:58): same-day pay access for a hard-to-fill shift. */
export const PremiumShiftCard = memo(function PremiumShiftCard({ shift, onView }: PremiumShiftCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.accent} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.tag}>SAME-DAY PAY ACCESS</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{`EST. ${formatWholeDollars(shift.estimatedPayCents)}`}</Text>
          </View>
        </View>
        <Text style={styles.role} numberOfLines={2}>
          {shift.title}
        </Text>
        <Text style={styles.detail}>{formatShiftWindow(shift.clockIn, shift.clockOut)}</Text>
        <Text style={[styles.detail, styles.location]} numberOfLines={2}>
          {shift.location ?? ''}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.access}>{`Access ${formatCents(shift.accessibleCents)} after shift`}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View shift: ${shift.title}`}
            hitSlop={touchSlop(sizes.viewShiftButton.width, sizes.viewShiftButton.height)}
            onPress={onView}
            style={({ pressed }) => [styles.button, pressed && { opacity: pressedOpacity }]}
          >
            <Text style={styles.buttonLabel}>View shift</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: radii.shiftCard,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    ...shadows.cardWide,
  },
  accent: { width: ACCENT_WIDTH, backgroundColor: colors.bgBrand },
  content: {
    flex: 1,
    minHeight: CARD_MIN_HEIGHT,
    paddingHorizontal: spacing.xl - spacing.xs, // Figma 12
    paddingVertical: scale(14),
    rowGap: spacing.xxs,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: { ...typography.microBold, color: colors.bgBrand, flexShrink: 1 },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: scale(4),
    borderRadius: radii.full,
    backgroundColor: colors.bgSurface,
  },
  badgeText: { ...typography.microSemibold, color: colors.bgBrand },
  role: { ...typography.roleTitle, color: colors.textPrimary },
  detail: { ...typography.caption, color: colors.textSecondary },
  location: { flex: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.xs },
  access: { ...typography.captionStrong, color: colors.bgBrand, flex: 1 },
  button: {
    minWidth: sizes.viewShiftButton.width,
    minHeight: sizes.viewShiftButton.height,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.card,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: { ...typography.label, lineHeight: typography.bodySm.lineHeight, color: colors.textInverse },
});
