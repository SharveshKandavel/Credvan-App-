import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingAction, type BookingState } from '@/components/shifts/BookingAction';
import { CancelAction } from '@/components/shifts/CancelAction';
import {
  borders,
  colors,
  pressedOpacity,
  radii,
  scale,
  shadows,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useShifts } from '@/hooks/useShifts';
import { formatDayHeading, formatTimeRange } from '@/lib/format';
import { formatCents } from '@/lib/money';
import {
  accessCents,
  canCancel,
  cancelDeadlineLabel,
  grossCents,
  hoursLabel,
  mapsUrl,
  ShiftFailure,
} from '@/lib/shifts';
import { goBack } from '@/lib/navigation';

// Figma "Shifts — Details" (489:24)
const HEADER_TOP = scale(18);
const HEADER_BOTTOM = spacing.xl;
const HEADER_GAP = spacing.xxs * 2; // 12
const CONTENT_TOP = spacing.xs;
const BLOCK_GAP = spacing.md;
const HERO_GAP = scale(14);
const FIELD_GAP = scale(2);

export default function ShiftDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { loading, getShift, overlapsBooking, book, cancel } = useShifts();
  const shift = getShift(id);
  const [attempt, setAttempt] = useState<'idle' | 'confirming' | 'unavailable' | 'overlap'>('idle');
  const [error, setError] = useState<string>();
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState<string>();

  if (!shift) {
    // Still loading (deep link) → wait; gone (taken by someone else / expired) → back to the list.
    if (loading) {
      return (
        <View style={[styles.screen, styles.centered]}>
          <ActivityIndicator color={colors.bgBrand} accessibilityLabel="Loading shift" />
        </View>
      );
    }
    return <Redirect href="/shifts" />;
  }

  const isBooked = shift.status === 'booked';
  const state: BookingState =
    attempt !== 'idle' ? attempt : overlapsBooking(shift) ? 'overlap' : 'ready';

  const onAccept = async () => {
    setError(undefined);
    setAttempt('confirming');
    try {
      const result = await book(shift.id);
      if (result === 'booked') {
        router.replace({ pathname: '/shifts/confirmed', params: { id: shift.id } });
        return;
      }
      setAttempt(result);
    } catch (e) {
      setAttempt('idle');
      setError(e instanceof ShiftFailure ? e.message : 'Something went wrong. Try again.');
    }
  };

  const runCancel = async () => {
    setCancelError(undefined);
    setCanceling(true);
    try {
      const result = await cancel(shift.id);
      if (result === 'too_late') {
        setCancelError('Shifts can’t be canceled within 24 hours of the start time.');
        return;
      }
      router.dismissTo('/shifts');
    } catch (e) {
      setCancelError(e instanceof ShiftFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setCanceling(false);
    }
  };

  const confirmCancel = () =>
    Alert.alert(
      'Cancel this shift?',
      'Your booking will be removed and the shift becomes available to other employees.',
      [
        { text: 'Keep shift', style: 'cancel' },
        { text: 'Cancel shift', style: 'destructive', onPress: runCancel },
      ],
    );

  const date = new Date(shift.clockIn);
  const gross = formatCents(grossCents(shift));
  const access = formatCents(accessCents(shift));

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={{ height: insets.top }} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={spacing.xs}
            onPress={() => goBack('/shifts')}
            style={({ pressed }) => [styles.back, pressed && { opacity: pressedOpacity }]}
          >
            <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={styles.backGlyph}>
              ←
            </Text>
          </Pressable>
          <Text style={styles.title} accessibilityRole="header">
            Shift details
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{isBooked ? 'CONFIRMED' : 'SAME-DAY WAGE ACCESS'}</Text>
            </View>
            <View style={styles.titleBlock}>
              <Text style={styles.heroTitle}>{shift.title}</Text>
              {shift.employerName ? <Text style={styles.employer}>{shift.employerName}</Text> : null}
            </View>
            <View style={styles.earnings}>
              <Text style={styles.earningsLabel}>Estimated gross earnings</Text>
              <Text style={styles.earningsValue}>{gross}</Text>
              <Text style={styles.access}>{`Access up to ${access} today after your shift`}</Text>
            </View>
          </View>

          <View style={styles.details}>
            <Field label="Date" value={formatDayHeading(date)} />
            <Field label="Time" value={formatTimeRange(shift.clockIn, shift.clockOut)} />
            <Field label="Hours" value={hoursLabel(shift)} />
            {shift.location ? <Field label="Location" value={shift.location} /> : null}
            {shift.address ? <Field label="Address" value={shift.address} /> : null}
            {shift.address ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="View location in maps"
                hitSlop={spacing.xs}
                onPress={() =>
                  Linking.openURL(mapsUrl(shift.address ?? '')).catch(() =>
                    Alert.alert('Couldn’t open Maps', 'Copy the address above into your maps app.'),
                  )
                }
                style={({ pressed }) => [styles.mapLink, pressed && { opacity: pressedOpacity }]}
              >
                <Text style={styles.mapLinkText}>View location ↗</Text>
              </Pressable>
            ) : null}
          </View>

          {isBooked ? (
            <View style={styles.bookedBlock}>
              <Text style={styles.bookedNote}>
                You’re booked for this shift.
              </Text>
              <CancelAction
                allowed={canCancel(shift)}
                deadlineLabel={cancelDeadlineLabel(shift)}
                busy={canceling}
                error={cancelError}
                onCancel={confirmCancel}
              />
            </View>
          ) : (
            <BookingAction
              state={state}
              error={error}
              onAccept={onAccept}
              onFindAnother={() => router.dismissTo('/shifts')}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgSurface },
  centered: { alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: HEADER_GAP,
    paddingTop: HEADER_TOP,
    paddingBottom: HEADER_BOTTOM,
    paddingHorizontal: spacing.gutter,
  },
  back: { minWidth: sizes.touchTarget - spacing.md, minHeight: sizes.touchTarget - spacing.md, justifyContent: 'center' },
  backGlyph: { ...typography.stat, fontSize: typography.calNav.fontSize, color: colors.bgBrand },
  title: { ...typography.pageTitle, color: colors.bgBrand, flex: 1 },
  content: {
    paddingTop: CONTENT_TOP,
    paddingHorizontal: spacing.gutter,
    paddingBottom: spacing.gutter,
    rowGap: BLOCK_GAP,
  },
  hero: {
    padding: spacing.md,
    rowGap: HERO_GAP,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    ...shadows.hero,
  },
  tag: {
    alignSelf: 'flex-start',
    padding: scale(6),
    borderRadius: radii.card,
    backgroundColor: colors.bgSurface,
  },
  tagText: { ...typography.shiftTag, color: colors.bgBrand },
  titleBlock: { rowGap: scale(4) },
  heroTitle: { ...typography.heroTitle, color: colors.bgBrand },
  employer: { ...typography.body15, color: colors.bgBrand },
  earnings: { padding: spacing.md, rowGap: spacing.xs, borderRadius: radii.card, backgroundColor: colors.bgSurface },
  earningsLabel: { ...typography.caption, color: colors.bgBrand },
  earningsValue: { ...typography.heroAmount, color: colors.bgBrand },
  access: { ...typography.heroAccess, color: colors.bgBrand },
  details: {
    padding: spacing.md,
    rowGap: spacing.xxs * 2,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  field: { rowGap: FIELD_GAP },
  fieldLabel: { ...typography.detailLabel, color: colors.bgBrand },
  fieldValue: { ...typography.rowStrong, color: colors.bgBrand },
  mapLink: { alignSelf: 'flex-start' },
  mapLinkText: { ...typography.bodySmStrong, color: colors.bgBrand },
  bookedBlock: { rowGap: BLOCK_GAP },
  bookedNote: { ...typography.bodySmStrong, color: colors.bgBrand },
});
