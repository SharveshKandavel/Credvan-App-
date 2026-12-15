import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  borders,
  colors,
  pressedOpacity,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { usePressGuard } from '@/hooks/usePressGuard';
import { formatTimeRange } from '@/lib/format';
import { formatCents } from '@/lib/money';
import { grossCents, hoursLabel, type Shift } from '@/lib/shifts';

type ShiftCardProps = { shift: Shift; onPress: (id: string) => void };

/** "Shift / Warehouse Associate" card on the Available tab (Figma 493:286). */
export const ShiftCard = memo(function ShiftCard({ shift, onPress }: ShiftCardProps) {
  const press = usePressGuard(onPress);
  const time = `${formatTimeRange(shift.clockIn, shift.clockOut)} · ${hoursLabel(shift)}`;
  const earnings = formatCents(grossCents(shift));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${shift.title}${shift.employerName ? `, ${shift.employerName}` : ''}. ${time}. Estimated gross earnings ${earnings}. View shift`}
      onPress={() => press(shift.id)}
      style={({ pressed }) => [styles.card, pressed && { opacity: pressedOpacity }]}
    >
      <Text style={styles.tag}>SAME-DAY WAGE ACCESS</Text>
      <Text style={styles.title}>{shift.title}</Text>
      {shift.employerName ? <Text style={styles.meta}>{shift.employerName}</Text> : null}
      <Text style={styles.time}>{time}</Text>
      {shift.location ? <Text style={styles.meta}>{shift.location}</Text> : null}
      <View style={styles.earnings}>
        <Text style={styles.meta}>Est. gross earnings</Text>
        <Text style={styles.earningsValue}>{earnings}</Text>
      </View>
      <View style={styles.button} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.buttonLabel}>View shift</Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    rowGap: scale(7),
    borderRadius: radii.shiftCard,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  tag: { ...typography.shiftTag, color: colors.bgBrand },
  title: { ...typography.titleMd, color: colors.bgBrand },
  meta: { ...typography.shiftMeta, color: colors.textSecondary },
  time: { ...typography.captionStrong, color: colors.bgBrand },
  earnings: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  earningsValue: { ...typography.earningsValue, color: colors.bgBrand },
  button: {
    minHeight: sizes.headerAction,
    borderRadius: radii.shiftCard,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: { ...typography.tab, color: colors.textInverse },
});
