import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  borders,
  colors,
  pressedOpacity,
  radii,
  scale,
  spacing,
  typography,
} from '@/constants/theme';
import { usePressGuard } from '@/hooks/usePressGuard';
import { formatLongDate, formatTimeRange } from '@/lib/format';
import { formatCents } from '@/lib/money';
import { accessCents, canCancel, cancelDeadlineLabel, grossCents, hoursLabel, type Shift } from '@/lib/shifts';

type BookedShiftCardProps = { shift: Shift; onPress: (id: string) => void };

/** "Shift card" with the Confirmed chip on the My shifts tab (Figma 488:4170). */
export const BookedShiftCard = memo(function BookedShiftCard({ shift, onPress }: BookedShiftCardProps) {
  const press = usePressGuard(onPress);
  const date = formatLongDate(new Date(shift.clockIn));
  const range = formatTimeRange(shift.clockIn, shift.clockOut);
  const hours = hoursLabel(shift);
  const gross = formatCents(grossCents(shift));
  const access = formatCents(accessCents(shift));
  const cancelNote = canCancel(shift)
    ? `Free to cancel until ${cancelDeadlineLabel(shift)}`
    : 'Can’t be canceled within 24 hours of the start';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Confirmed. ${shift.title}. ${date}, ${range}, ${hours}. Estimated gross earnings ${gross}. Access up to ${access} today after your shift. ${cancelNote}.`}
      onPress={() => press(shift.id)}
      style={({ pressed }) => [styles.card, pressed && { opacity: pressedOpacity }]}
    >
      <View style={styles.chip}>
        <Text style={styles.chipText}>✓  Confirmed</Text>
      </View>
      <Text style={styles.title}>{shift.title}</Text>
      {shift.employerName ? <Text style={styles.meta}>{shift.employerName}</Text> : null}
      <View>
        <Text style={styles.when}>{date}</Text>
        <Text style={styles.when}>
          <Text style={styles.whenStrong}>{range}</Text>
          {` · ${hours}`}
        </Text>
      </View>
      {shift.location || shift.address ? (
        <View>
          {shift.location ? <Text style={styles.place}>{shift.location}</Text> : null}
          {shift.address ? <Text style={styles.meta}>{shift.address}</Text> : null}
        </View>
      ) : null}
      <Text style={styles.meta}>
        {'Est. gross earnings  '}
        <Text style={styles.gross}>{gross}</Text>
      </Text>
      <Text style={styles.access}>{`Access up to ${access} today after your shift`}</Text>
      <Text style={styles.meta}>{cancelNote}</Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    rowGap: spacing.sm,
    borderRadius: radii.shiftCard,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: scale(6),
    borderRadius: radii.card,
    backgroundColor: colors.bgAccentSubtle,
  },
  chipText: { ...typography.chip, color: colors.bgBrand },
  title: { ...typography.bookedTitle, color: colors.bgBrand },
  meta: { ...typography.caption, color: colors.textSecondary },
  when: { ...typography.bodySmStrong, color: colors.bgBrand },
  whenStrong: { fontFamily: typography.chip.fontFamily },
  place: { ...typography.caption, fontFamily: typography.label.fontFamily, color: colors.textSecondary },
  gross: { ...typography.cardTitle, fontFamily: typography.chip.fontFamily, color: colors.bgBrand },
  access: { ...typography.accessLineSm, color: colors.bgBrand },
});
