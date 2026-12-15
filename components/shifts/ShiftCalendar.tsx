import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import {
  borders,
  colors,
  fontScaleCap,
  pressedOpacity,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { formatLongDate, formatMonthTitle } from '@/lib/format';
import { dayKey } from '@/lib/shifts';

const dotIcon = require('@/assets/icons/calendar-dot.svg');

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const CELL_GAP = scale(4);
const ROW_GAP = spacing.xxs * 2; // 12
const DOT_OFFSET = scale(-6);

type ShiftCalendarProps = {
  /** Any date inside the month being shown. */
  month: Date;
  onMonthChange: (next: Date) => void;
  selected: Date | null;
  onSelect: (date: Date) => void;
  /** Day keys ("YYYY-MM-DD") that get a dot, with a short description for screen readers. */
  marked: ReadonlyMap<string, string>;
  legend: string;
};

/** Weeks of the month as rows of 7 cells; `null` pads the days before the 1st and after the last. */
function buildWeeks(month: Date): (Date | null)[][] {
  const year = month.getFullYear();
  const m = month.getMonth();
  const lead = new Date(year, m, 1).getDay();
  const days = new Date(year, m + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(year, m, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Month grid from the Shifts frames: pill for the selected day, dot under days with shifts. */
export const ShiftCalendar = memo(function ShiftCalendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  marked,
  legend,
}: ShiftCalendarProps) {
  const monthTime = month.getTime();
  // Keyed on the timestamp so a fresh Date for the same month doesn't rebuild the grid.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const weeks = useMemo(() => buildWeeks(month), [monthTime]);
  const shiftMonth = (delta: number) =>
    onMonthChange(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  const selectedKey = selected ? dayKey(selected) : null;
  const todayKey = dayKey(new Date());

  return (
    <View style={styles.card}>
      <View style={styles.monthRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          hitSlop={spacing.xs}
          onPress={() => shiftMonth(-1)}
          style={({ pressed }) => [styles.nav, pressed && { opacity: pressedOpacity }]}
        >
          <Text allowFontScaling={false} style={styles.navGlyph}>‹</Text>
        </Pressable>
        <Text style={styles.month} accessibilityRole="header" accessibilityLiveRegion="polite">
          {formatMonthTitle(month)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          hitSlop={spacing.xs}
          onPress={() => shiftMonth(1)}
          style={({ pressed }) => [styles.nav, styles.navRight, pressed && { opacity: pressedOpacity }]}
        >
          <Text allowFontScaling={false} style={styles.navGlyph}>›</Text>
        </Pressable>
      </View>

      <View style={styles.week} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {WEEKDAYS.map((d) => (
          <Text key={d} style={styles.weekday}>
            {d}
          </Text>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} style={styles.week}>
          {week.map((date, di) => {
            if (!date) return <View key={di} style={styles.cell} />;
            const key = dayKey(date);
            const isToday = key === todayKey;
            const isSelected = key === selectedKey;
            const note = marked.get(key);
            return (
              <Pressable
                key={di}
                accessibilityRole="button"
                accessibilityLabel={`${isToday ? 'Today, ' : ''}${formatLongDate(date)}${note ? `, ${note}` : ''}`}
                accessibilityState={{ selected: isSelected }}
                hitSlop={{ top: spacing.xxs - 2, bottom: spacing.xxs - 2 }}
                onPress={() => onSelect(date)}
                style={styles.cell}
              >
                <View style={[styles.day, isToday && !isSelected && styles.dayToday, isSelected && styles.daySelected]}>
                  <Text
                    maxFontSizeMultiplier={fontScaleCap.chrome}
                    style={isSelected ? styles.dayTextActive : styles.dayText}
                  >
                    {date.getDate()}
                  </Text>
                </View>
                {note ? <Image source={dotIcon} style={styles.dot} accessible={false} /> : null}
              </Pressable>
            );
          })}
        </View>
      ))}

      <Text style={styles.legend} accessibilityLabel={legend}>{`●  ${legend}`}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    rowGap: ROW_GAP,
    borderRadius: radii.shiftCard,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nav: { minWidth: sizes.touchTarget - spacing.md, alignItems: 'flex-start' },
  navRight: { alignItems: 'flex-end' },
  navGlyph: { ...typography.calNav, color: colors.bgBrand },
  month: { ...typography.calMonth, color: colors.bgBrand },
  week: { flexDirection: 'row', columnGap: CELL_GAP },
  weekday: { ...typography.calWeekday, flex: 1, textAlign: 'center', color: colors.textSecondary },
  cell: { flex: 1, minHeight: sizes.calendarDay },
  day: {
    flex: 1,
    borderRadius: radii.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Not in Figma: a hairline ring so people can find today in the month grid.
  dayToday: { borderWidth: borders.regular, borderColor: colors.bgBrand },
  daySelected: { backgroundColor: colors.bgBrand },
  dayText: { ...typography.calDay, color: colors.bgBrand },
  dayTextActive: { ...typography.calDayActive, color: colors.textInverse },
  dot: {
    position: 'absolute',
    bottom: DOT_OFFSET,
    alignSelf: 'center',
    width: sizes.calendarDot,
    height: sizes.calendarDot,
  },
  legend: { ...typography.calLegend, color: colors.textSecondary },
});
