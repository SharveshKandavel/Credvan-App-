import { memo, useCallback } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image, type ImageSource } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { EarningsCard } from '@/components/home/EarningsCard';
import { PremiumShiftCard } from '@/components/home/PremiumShiftCard';
import { QuickAction } from '@/components/home/QuickAction';
import { WeeklySummary } from '@/components/home/WeeklySummary';
import {
  colors,
  designSafeArea,
  fontScaleCap,
  pressedOpacity,
  radii,
  scale,
  shadows,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useHomeSummary } from '@/hooks/useHomeSummary';

const logo = require('@/assets/images/credvan-logo-home.png');
const bellIcon = require('@/assets/icons/bell.svg');
const profileIcon = require('@/assets/icons/profile.svg');
const transferIcon = require('@/assets/icons/arrow-left-right.svg');
const calendarIcon = require('@/assets/icons/calendar.svg');

// Figma "Home" (302:17)
const HEADER_TOP = scale(56);
const ACTIONS_TO_GREETING = scale(8);
const GREETING_INSET = scale(12);
const HEADER_TO_CARD = spacing.xl;
const HEADER_BOTTOM = scale(28);
const LOGO_LEFT = scale(3); // Figma x = -21 inside the 24pt gutter
const LOGO_TOP = scale(5);
const ACTION_GAP = spacing.xxs * 2; // Figma 10; 12 keeps 8pt between the two 44pt touch areas
const SECTION_GAP = spacing.gutter;
const SECTION_TITLE_GAP = scale(14);
const SHIFT_TITLE_GAP = spacing.xxs * 2; // 12
const QUICK_GAP = scale(12);

/** Quiet time-of-day greeting (Figma only shows "Hi, name"; this is a small warmth touch). */
function greeting(firstName: string | undefined): string {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return firstName ? `${part}, ${firstName}` : part;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { summary, loading, failed, reload, refreshing, refresh } = useHomeSummary();
  const headerTop = Math.max(insets.top + HEADER_TOP - designSafeArea.top, insets.top + spacing.xs);
  // Stable handlers so the memoised cards below don't re-render on every parent render.
  const openNotifications = useCallback(() => router.push('/notifications'), []);
  const openProfile = useCallback(() => router.push('/profile'), []);
  const openCashOut = useCallback(() => router.push('/cash-out'), []);
  const openTransfer = useCallback(() => router.navigate('/transfer'), []);
  const openShifts = useCallback(() => router.navigate('/shifts'), []);
  const openHelp = useCallback(() => router.push('/settings/help'), []);
  const premiumId = summary?.premiumShift?.id;
  const openPremiumShift = useCallback(
    () => router.push({ pathname: '/shifts/[id]', params: { id: premiumId ?? '' } }),
    [premiumId],
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.textInverse} />
        }
      >
        <View style={[styles.header, { paddingTop: headerTop }]}>
          <View>
            <View style={styles.actionsRow}>
              <View style={styles.actions}>
                <HeaderButton icon={bellIcon} label="Notifications" onPress={openNotifications} />
                <HeaderButton icon={profileIcon} label="My profile" onPress={openProfile} />
              </View>
            </View>
            <View style={styles.greetingRow}>
              <Text
                style={styles.greeting}
                accessibilityRole="header"
                numberOfLines={2}
                maxFontSizeMultiplier={fontScaleCap.chrome}
              >
                {greeting(summary?.firstName)}
              </Text>
            </View>
            <Image
              source={logo}
              style={styles.logo}
              contentFit="cover"
              accessibilityLabel="Credvan"
              accessibilityIgnoresInvertColors
            />
          </View>

          {summary ? (
            <EarningsCard
              earnedCents={summary.earnedCents}
              availableCents={summary.availableCents}
              withdrawnCents={summary.withdrawnCents}
              eligibleCents={summary.eligibleCents}
              onCashOut={openCashOut}
            />
          ) : (
            <View style={styles.loadingCard} accessibilityLiveRegion="polite">
              {loading && !failed ? (
                <View style={styles.skeletons} accessibilityLabel="Loading your earnings" accessible>
                  <View style={[styles.skeleton, { width: '55%' }]} />
                  <View style={[styles.skeleton, styles.skeletonAmount]} />
                  <View style={[styles.skeleton, { width: '40%' }]} />
                  <View style={styles.skeleton} />
                </View>
              ) : (
                <>
                  <Text style={styles.loadingText} accessibilityRole="alert" accessibilityLiveRegion="polite">
                    We couldn’t load your earnings. Check your connection, then try again.
                  </Text>
                  <Button label="Try again" variant="brandOutline" size="compact" onPress={reload} style={styles.retry} />
                </>
              )}
            </View>
          )}
        </View>

        <View style={styles.body}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle} accessibilityRole="header" maxFontSizeMultiplier={fontScaleCap.body}>
              Quick actions
            </Text>
            <View style={styles.quickRow}>
              <QuickAction label="Transfer" icon={transferIcon} onPress={openTransfer} />
              <QuickAction label="Shifts" icon={calendarIcon} onPress={openShifts} />
              <QuickAction label="Get Help" glyph="?" onPress={openHelp} />
            </View>
          </View>

          {summary?.premiumShift ? (
            <View style={styles.shiftSection}>
              <View style={styles.shiftHeader}>
                <Text style={styles.sectionTitleInline} accessibilityRole="header" maxFontSizeMultiplier={fontScaleCap.body}>
                  Earn more
                </Text>
                <Pressable
                  accessibilityRole="link"
                  hitSlop={{ top: spacing.md, bottom: spacing.md, left: spacing.md, right: spacing.md }}
                  onPress={openShifts}
                  style={({ pressed }) => pressed && { opacity: pressedOpacity }}
                >
                  <Text style={styles.viewAll}>View all</Text>
                </Pressable>
              </View>
              <PremiumShiftCard
                shift={summary.premiumShift}
                onView={openPremiumShift}
              />
            </View>
          ) : null}

          {summary ? (
            <WeeklySummary hoursWorked={summary.hoursWorked} grossCents={summary.grossCents} />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

type HeaderButtonProps = { icon: ImageSource; label: string; onPress: () => void };

const HeaderButton = memo(function HeaderButton({ icon, label, onPress }: HeaderButtonProps) {
  const slop = (sizes.touchTarget - sizes.headerAction) / 2;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={slop}
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && { opacity: pressedOpacity }]}
    >
      <Image source={icon} style={styles.headerIcon} accessible={false} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp },
  scroll: { flexGrow: 1 },
  header: {
    paddingHorizontal: spacing.gutter,
    paddingBottom: HEADER_BOTTOM,
    rowGap: HEADER_TO_CARD,
    backgroundColor: colors.bgBrand,
  },
  actionsRow: { minHeight: scale(48), flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  actions: { flexDirection: 'row', columnGap: ACTION_GAP },
  headerButton: {
    width: sizes.headerAction,
    height: sizes.headerAction,
    borderRadius: sizes.headerAction / 2,
    backgroundColor: colors.overlayOnBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: { width: sizes.iconSm, height: sizes.iconSm },
  greetingRow: { minHeight: scale(24), marginTop: ACTIONS_TO_GREETING, paddingLeft: GREETING_INSET },
  greeting: { ...typography.greeting, color: colors.textInverse },
  logo: {
    position: 'absolute',
    left: LOGO_LEFT - spacing.gutter,
    top: LOGO_TOP,
    width: sizes.logoHome.width,
    height: sizes.logoHome.height,
    borderRadius: radii.logo,
    shadowColor: colors.shadowBrand,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
  },
  loadingCard: {
    minHeight: scale(284),
    padding: spacing.xl,
    justifyContent: 'center',
    borderRadius: radii.cardLg,
    backgroundColor: colors.bgSurface,
    ...shadows.card,
  },
  loadingText: { ...typography.bodySm, color: colors.textSecondary, textAlign: 'center' },
  retry: { marginTop: spacing.md, alignSelf: 'center', minWidth: scale(160) },
  skeletons: { alignSelf: 'stretch', rowGap: spacing.sm },
  skeleton: { height: scale(14), borderRadius: scale(7), backgroundColor: colors.skeleton },
  skeletonAmount: { height: scale(40), width: '70%' },
  body: { padding: spacing.gutter, rowGap: SECTION_GAP, backgroundColor: colors.bgApp },
  section: { rowGap: SECTION_TITLE_GAP },
  sectionTitle: { ...typography.sectionTitle, color: colors.textPrimary },
  quickRow: { flexDirection: 'row', columnGap: QUICK_GAP },
  shiftSection: { rowGap: SHIFT_TITLE_GAP },
  shiftHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitleInline: { ...typography.sectionTitle, color: colors.textPrimary },
  viewAll: { ...typography.bodySmStrong, color: colors.textBrand },
});
