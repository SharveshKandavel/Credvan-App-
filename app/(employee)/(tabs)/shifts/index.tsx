import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { BookedShiftCard } from '@/components/shifts/BookedShiftCard';
import { SegmentedTabs } from '@/components/shifts/SegmentedTabs';
import { ShiftCalendar } from '@/components/shifts/ShiftCalendar';
import { ShiftCard } from '@/components/shifts/ShiftCard';
import {
  borders,
  colors,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useShifts } from '@/hooks/useShifts';
import { formatDayHeading, formatMonthDay } from '@/lib/format';
import { dayKey, shiftDayKey, type Shift } from '@/lib/shifts';

const calendarIcon = require('@/assets/icons/calendar-empty.svg');

type Mode = 'available' | 'mine';
const TABS = [
  { key: 'available', label: 'Available' },
  { key: 'mine', label: 'My shifts' },
] as const;

// Figma "Shifts — Calendar" (489:23 / 528:156) and "My shifts" (495:697)
const HEADER_TOP = scale(18);
const HEADER_BOTTOM = spacing.xl;
const HEADER_GAP = scale(4);
const SECTION_GAP = spacing.xl;
const LIST_GAP = spacing.xxs * 2; // 12

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function groupByDay(shifts: Shift[]): Map<string, Shift[]> {
  const map = new Map<string, Shift[]>();
  for (const s of shifts) {
    const key = shiftDayKey(s);
    map.set(key, [...(map.get(key) ?? []), s]);
  }
  return map;
}

export default function ShiftsScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tab?: string; t?: string }>();
  const { loading, failed, reload, available, booked } = useShifts();

  // What the user picked by hand; anything not picked is derived from the data below.
  const [pickedMode, setPickedMode] = useState<Mode | null>(null);
  const [pickedDay, setPickedDay] = useState<Date | null>(null);
  const [pickedMonth, setPickedMonth] = useState<Date | null>(null);

  // "View my shifts" on the confirmation screen links here with ?tab=mine&t=<timestamp>; a new
  // link clears the manual tab choice so it always lands on My shifts.
  const linkKey = `${params.tab ?? ''}-${params.t ?? ''}`;
  const [seenLink, setSeenLink] = useState(linkKey);
  if (seenLink !== linkKey) {
    setSeenLink(linkKey);
    setPickedMode(null);
    setPickedDay(null);
    setPickedMonth(null);
  }
  const mode: Mode = pickedMode ?? (params.tab === 'mine' ? 'mine' : 'available');

  const changeMode = (next: Mode) => {
    setPickedMode(next);
    setPickedDay(null);
    setPickedMonth(null);
  };

  const availableByDay = useMemo(() => groupByDay(available), [available]);
  const bookedByDay = useMemo(() => groupByDay(booked), [booked]);
  const activeByDay = mode === 'mine' ? bookedByDay : availableByDay;

  // Until the user taps a day, show the first day that has something (else today).
  const list = mode === 'mine' ? booked : available;
  const firstShift = list[0];
  const selected = pickedDay ?? (firstShift ? new Date(firstShift.clockIn) : new Date());
  const month = pickedMonth ?? new Date(selected.getFullYear(), selected.getMonth(), 1);

  const marked = useMemo(() => {
    const map = new Map<string, string>();
    activeByDay.forEach((list, key) => {
      map.set(key, mode === 'mine' ? 'booked shift' : plural(list.length, 'shift available', 'shifts available'));
    });
    return map;
  }, [activeByDay, mode]);

  const monthPrefix = `${month.getFullYear()}-${(month.getMonth() + 1).toString().padStart(2, '0')}`;
  const monthHasMarks = [...marked.keys()].some((k) => k.startsWith(monthPrefix));
  const legend =
    mode === 'mine'
      ? booked.length === 1 && booked[0]
        ? `Booked shift · ${formatMonthDay(new Date(booked[0].clockIn))}`
        : booked.length > 1
          ? 'Booked shifts'
          : 'No booked shifts'
      : monthHasMarks
        ? 'Premium Shifts available'
        : 'No Premium Shifts available';

  const day = selected;
  const dayShifts = availableByDay.get(dayKey(day)) ?? [];
  const openShift = useCallback((id: string) => router.push({ pathname: '/shifts/[id]', params: { id } }), []);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={{ height: insets.top }} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Shifts
          </Text>
          <Text style={styles.subtitle}>Find additional shifts for your role at your employer.</Text>
        </View>

        <View style={styles.content}>
          <SegmentedTabs tabs={TABS} value={mode} onChange={changeMode} />

          <ShiftCalendar
            month={month}
            onMonthChange={setPickedMonth}
            selected={selected}
            onSelect={setPickedDay}
            marked={marked}
            legend={legend}
          />

          {loading ? (
            <ActivityIndicator color={colors.bgBrand} accessibilityLabel="Loading shifts" />
          ) : failed ? (
            <EmptyCard
              title="We couldn’t load shifts"
              body="Check your connection, then try again."
              onRetry={reload}
            />
          ) : mode === 'available' ? (
            <View style={styles.list}>
              <Text style={styles.dayHeading} accessibilityRole="header">
                {formatDayHeading(day)}
              </Text>
              <Text style={styles.count}>{plural(dayShifts.length, 'shift available', 'shifts available')}</Text>
              {dayShifts.length === 0 ? (
                <EmptyCard
                  title="No shifts available"
                  body="Check back later or explore other dates for available shifts."
                  icon
                />
              ) : (
                dayShifts.map((shift) => (
                  <ShiftCard key={shift.id} shift={shift} onPress={openShift} />
                ))
              )}
            </View>
          ) : (
            <View style={styles.list}>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Upcoming bookings
              </Text>
              <Text style={styles.count}>{plural(booked.length, 'confirmed booking', 'confirmed bookings')}</Text>
              {booked.length === 0 ? (
                <EmptyCard title="No bookings yet" body="Shifts you accept will appear here." icon />
              ) : (
                booked.map((shift) => (
                  <BookedShiftCard key={shift.id} shift={shift} onPress={openShift} />
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

type EmptyCardProps = { title: string; body: string; icon?: boolean; onRetry?: () => void };

/** "No shifts empty state" card (Figma 528:335). */
function EmptyCard({ title, body, icon = false, onRetry }: EmptyCardProps) {
  return (
    <View style={styles.emptyWrap}>
    <View style={styles.empty} accessibilityRole={onRetry ? 'alert' : undefined}>
      {icon ? (
        <View style={styles.emptyIcon}>
          <Image source={calendarIcon} style={styles.emptyGlyph} accessible={false} />
        </View>
      ) : null}
      <View style={styles.emptyText}>
        <Text style={styles.emptyTitle}>{title}</Text>
        <Text style={styles.emptyBody}>{body}</Text>
        {onRetry ? <Button size="compact" label="Try again" onPress={onRetry} style={styles.retry} /> : null}
      </View>
    </View>
    {onRetry ? <Button label="Try again" variant="brandOutline" size="compact" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp },
  scroll: { flexGrow: 1 },
  header: {
    paddingTop: HEADER_TOP,
    paddingBottom: HEADER_BOTTOM,
    paddingHorizontal: spacing.gutter,
    rowGap: HEADER_GAP,
  },
  title: { ...typography.heading, color: colors.bgBrand },
  subtitle: { ...typography.bodySm, color: colors.textSecondary },
  content: { paddingHorizontal: spacing.gutter, paddingBottom: spacing.gutter, rowGap: SECTION_GAP },
  list: { rowGap: LIST_GAP },
  dayHeading: { ...typography.titleMd, color: colors.bgBrand },
  sectionTitle: { ...typography.sectionTitle, color: colors.bgBrand },
  count: { ...typography.caption, color: colors.textSecondary },
  emptyWrap: { rowGap: spacing.md },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: LIST_GAP,
    padding: spacing.md,
    borderRadius: radii.cardMd,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgAccentSubtle,
  },
  emptyIcon: {
    width: sizes.emptyIcon,
    height: sizes.emptyIcon,
    borderRadius: radii.shiftCard,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyGlyph: { width: sizes.iconSm, height: sizes.iconSm },
  emptyText: { flex: 1, rowGap: scale(4) },
  retry: { marginTop: spacing.xs },
  emptyTitle: { ...typography.cardTitle, fontFamily: typography.chip.fontFamily, color: colors.bgBrand },
  emptyBody: { ...typography.caption, color: colors.textSecondary },
});
