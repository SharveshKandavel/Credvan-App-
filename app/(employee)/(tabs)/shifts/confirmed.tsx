import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  borders,
  colors,
  designSafeArea,
  pressedOpacity,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useHardwareBackTo } from '@/hooks/useHardwareBackTo';
import { useShifts } from '@/hooks/useShifts';
import { formatLongDate, formatTimeRange } from '@/lib/format';
import { formatCents } from '@/lib/money';
import { accessCents, grossCents, hoursLabel } from '@/lib/shifts';

const confirmedIcon = require('@/assets/icons/shift-confirmed.svg');

// Figma "Shifts — Confirmed" (489:25)
const ICON_TOP = scale(68);
const BLOCK_GAP = spacing.md;
const CARD_PAD = spacing.xl;
const CARD_GAP = spacing.xxs * 2; // 12

export default function ShiftConfirmedScreen() {
  const insets = useSafeAreaInsets();
  useHardwareBackTo('/shifts');
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getShift } = useShifts();
  const shift = getShift(id);

  if (!shift || shift.status !== 'booked') return <Redirect href="/shifts" />;

  const date = formatLongDate(new Date(shift.clockIn));
  const gross = formatCents(grossCents(shift));
  const access = formatCents(accessCents(shift));

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      {/* Booking is done; swiping back would land on a details screen that can no longer book. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <View style={{ height: insets.top }} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Image source={confirmedIcon} style={styles.icon} accessible={false} accessibilityIgnoresInvertColors />
        <Text style={styles.heading} accessibilityRole="header">
          Your shift is confirmed
        </Text>
        <Text style={styles.lead}>
          {`You’re booked for an additional ${shift.title} shift${shift.employerName ? ` at ${shift.employerName}` : ''}.`}
        </Text>

        <View style={styles.card}>
          <View style={styles.chip}>
            <Text style={styles.chipText}>Confirmed</Text>
          </View>
          <Text style={styles.strong}>{date}</Text>
          <Text style={styles.strong}>{formatTimeRange(shift.clockIn, shift.clockOut)}</Text>
          <Text style={styles.regular}>{hoursLabel(shift)}</Text>
          {shift.location ? <Text style={styles.strong}>{shift.location}</Text> : null}
          {shift.address ? <Text style={styles.regular}>{shift.address}</Text> : null}
        </View>

        <Text style={styles.regular}>{`Est. gross earnings ${gross}`}</Text>
        <Text style={styles.access}>{`Access up to ${access} today after your shift`}</Text>
        <Text style={styles.note}>Access becomes available after your completed shift is verified.</Text>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.dismissTo({ pathname: '/shifts', params: { tab: 'mine', t: String(Date.now()) } })}
            style={({ pressed }) => [styles.primary, pressed && { opacity: pressedOpacity }]}
          >
            <Text style={styles.primaryLabel}>View my shifts</Text>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            hitSlop={spacing.xs}
            onPress={() => router.navigate('/home')}
            style={({ pressed }) => [styles.linkWrap, pressed && { opacity: pressedOpacity }]}
          >
            <Text style={styles.link}>Back to Home</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgSurface },
  scroll: {
    flexGrow: 1,
    paddingTop: Math.max(ICON_TOP - designSafeArea.top, spacing.md),
    paddingHorizontal: spacing.gutter,
    paddingBottom: spacing.gutter,
    rowGap: BLOCK_GAP,
  },
  icon: { width: sizes.confirmedIcon, height: sizes.confirmedIcon },
  heading: { ...typography.confirmHeading, color: colors.bgBrand },
  lead: { ...typography.body15, color: colors.bgBrand },
  card: {
    padding: CARD_PAD,
    rowGap: CARD_GAP,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  chip: { alignSelf: 'flex-start', padding: scale(6), borderRadius: radii.card, backgroundColor: colors.bgSurface },
  chipText: { ...typography.shiftTag, color: colors.bgBrand },
  strong: { ...typography.summaryStrong, color: colors.bgBrand },
  regular: { ...typography.bodySm, color: colors.bgBrand },
  access: { ...typography.accessLine, color: colors.bgBrand },
  note: { ...typography.caption, color: colors.bgBrand },
  actions: { marginTop: 'auto', paddingTop: spacing.md, rowGap: spacing.md },
  primary: {
    minHeight: sizes.bookingButton,
    borderRadius: radii.card,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabel: { ...typography.bookingCta, color: colors.textInverse },
  linkWrap: { alignSelf: 'center', paddingVertical: spacing.xxs },
  link: { ...typography.rowStrong, color: colors.bgBrand, textAlign: 'center' },
});
