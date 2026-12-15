import { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { TabScreen } from '@/components/transfer/TabScreen';
import {
  borders,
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
import { useActivity } from '@/hooks/useActivity';
import {
  formatHours,
  groupCashOuts,
  groupEarnings,
  type CashOutEntry,
  type CashOutStatus,
  type EarningsEntry,
} from '@/lib/activity';
import { formatCents } from '@/lib/money';

const transferIcon = require('@/assets/icons/activity/transfer.svg');
const clockIcon = require('@/assets/icons/activity/clock.svg');

type Tab = 'cashOuts' | 'earnings';
const TABS = [
  { key: 'cashOuts', label: 'Cash outs' },
  { key: 'earnings', label: 'Earnings' },
] as const;

const STATUS_LABEL: Record<CashOutStatus, string> = {
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
};

// Figma "Activity — Cash outs / Earnings" (581:227 / 581:268)
const TITLE_TOP = Math.max(scale(56) - designSafeArea.top, spacing.sm);
const TITLE_TO_TABS = spacing.md;
const TABS_TO_BODY = spacing.md;
const SECTION_GAP = spacing.md;
const CARD_GAP = spacing.xxs * 2; // 12
const SKELETON_GAP = CARD_GAP;

export default function ActivityScreen() {
  const { activity, loading, failed, reload, refresh, refreshing } = useActivity();
  const [tab, setTab] = useState<Tab>('cashOuts');

  const cashOuts = useMemo(() => groupCashOuts(activity?.cashOuts ?? []), [activity]);
  const earnings = useMemo(() => groupEarnings(activity?.earnings ?? []), [activity]);

  return (
    <TabScreen onRefresh={refresh} refreshing={refreshing}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Activity
        </Text>
        <View accessibilityRole="tablist" style={styles.tabs}>
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Pressable
                key={t.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                hitSlop={{ top: 2, bottom: 2 }}
                onPress={() => setTab(t.key)}
                style={({ pressed }) => [
                  styles.tab,
                  { backgroundColor: active ? colors.bgBrand : colors.bgSurface },
                  pressed && { opacity: pressedOpacity },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={fontScaleCap.control}
                  style={[styles.tabLabel, { color: active ? colors.textInverse : colors.bgBrand }]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.body}>
        {loading ? (
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Loading your activity"
            accessibilityState={{ busy: true }}
            style={styles.skeletons}
          >
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.skeleton} />
            ))}
          </View>
        ) : failed || !activity ? (
          <View style={styles.emptyEarnings} accessibilityLiveRegion="polite">
            <Text style={styles.notice} accessibilityRole="alert">
              We couldn’t load your activity.
            </Text>
            <Text style={styles.emptyBody}>Check your connection, then try again.</Text>
            <Button label="Try again" variant="brandOutline" size="compact" onPress={reload} style={styles.retryButton} />
          </View>
        ) : tab === 'cashOuts' ? (
          cashOuts.length === 0 ? (
            <View style={styles.emptyEarnings}>
              <Text style={styles.notice}>No cash outs yet</Text>
              <Text style={styles.emptyBody}>Your cash-out history will appear here.</Text>
              <Button
                label="Cash out"
                variant="brandOutline"
                size="compact"
                onPress={() => router.push('/cash-out')}
                style={styles.retryButton}
              />
            </View>
          ) : (
            cashOuts.map((section) => (
              <View key={section.key} style={styles.section}>
                <Text style={styles.date} accessibilityRole="header">
                  {section.title}
                </Text>
                {section.items.map((entry) => (
                  <CashOutCard key={entry.id} entry={entry} />
                ))}
              </View>
            ))
          )
        ) : earnings.length === 0 ? (
          <View style={styles.emptyEarnings}>
            <Text style={styles.notice}>No earnings to show yet</Text>
            <Text style={styles.emptyBody}>
              Your hours and earnings will appear here once your employer reports them.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.disclaimer}>
              Based on employer-reported hours. Estimated gross earnings are before taxes and deductions.
            </Text>
            {earnings.map((section) => (
              <View key={section.key} style={styles.section}>
                <Text style={styles.date} accessibilityRole="header">
                  {section.title}
                </Text>
                {section.items.map((entry) => (
                  <EarningsCard key={entry.day} entry={entry} />
                ))}
              </View>
            ))}
          </>
        )}
      </View>
    </TabScreen>
  );
}

const CashOutCard = memo(function CashOutCard({ entry }: { entry: CashOutEntry }) {
  const label = STATUS_LABEL[entry.status];
  const amount = `−${formatCents(entry.amountCents)}`;
  return (
    <View style={styles.card} accessible accessibilityLabel={`Cash out, ${amount}, ${label}`}>
      <View style={styles.iconBox}>
        <Image source={transferIcon} style={styles.icon} accessible={false} />
      </View>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>Cash out</Text>
        <View style={[styles.pill, entry.status !== 'processing' && styles.pillBordered]}>
          <Text style={[styles.pillText, entry.status === 'failed' && { color: colors.statusDanger }]}>
            {label}
          </Text>
        </View>
      </View>
      <Text style={styles.amount} maxFontSizeMultiplier={fontScaleCap.control}>
        {amount}
      </Text>
    </View>
  );
});

const EarningsCard = memo(function EarningsCard({ entry }: { entry: EarningsEntry }) {
  const hours = formatHours(entry.minutes);
  const gross = formatCents(entry.grossCents);
  return (
    <View style={styles.card} accessible accessibilityLabel={`Hours worked, ${hours}. ${gross} estimated gross earnings`}>
      <View style={styles.iconBox}>
        <Image source={clockIcon} style={styles.icon} accessible={false} />
      </View>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>Hours worked</Text>
        <Text style={styles.hours}>{hours}</Text>
      </View>
      <View style={styles.earnings}>
        <Text style={styles.amount}>{gross}</Text>
        <Text style={styles.grossLabel}>Est. gross earnings</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  header: { marginTop: TITLE_TOP, rowGap: TITLE_TO_TABS },
  title: { ...typography.activityTitle, color: colors.bgBrand },
  tabs: { flexDirection: 'row', columnGap: CARD_GAP },
  tab: {
    flex: 1,
    minHeight: sizes.tabPill,
    borderRadius: radii.pillCompact - scale(3), // 24pt
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: { ...typography.tabLabel15 },
  body: { marginTop: TABS_TO_BODY, rowGap: SECTION_GAP },
  section: { rowGap: CARD_GAP },
  date: { ...typography.labelRelaxed, lineHeight: typography.caption.lineHeight, color: colors.bgBrand },
  card: {
    minHeight: sizes.activityCard,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: CARD_GAP,
    padding: spacing.md,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    ...shadows.card,
  },
  iconBox: {
    width: sizes.iconLarge,
    height: sizes.iconLarge,
    borderRadius: radii.field,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: sizes.iconSm, height: sizes.iconSm },
  cardText: { flex: 1, rowGap: scale(6) },
  cardTitle: { ...typography.tabLabel15, color: colors.bgBrand },
  hours: { ...typography.micro, color: colors.bgBrand },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: scale(4),
    borderRadius: radii.full,
    backgroundColor: colors.bgSurface,
  },
  pillBordered: { borderWidth: borders.thin, borderColor: colors.borderDefault },
  pillText: { ...typography.microBold, color: colors.bgBrand },
  amount: { ...typography.amount18, color: colors.bgBrand, textAlign: 'right' },
  earnings: { alignItems: 'flex-end', rowGap: scale(4), maxWidth: scale(116) },
  grossLabel: { ...typography.microSemibold, color: colors.bgBrand, textAlign: 'right' },
  disclaimer: { ...typography.micro, color: colors.bgBrand },
  notice: { ...typography.labelRelaxed, lineHeight: typography.caption.lineHeight, color: colors.textLink },
  retryButton: { alignSelf: 'flex-start', minWidth: scale(160), marginTop: spacing.xs },
  emptyBody: { ...typography.micro, color: colors.textMuted },
  emptyEarnings: { rowGap: spacing.xs },
  skeletons: { rowGap: SKELETON_GAP },
  // Same height as a real card so the list doesn't jump when data arrives.
  skeleton: { height: sizes.activityCard, borderRadius: radii.card, backgroundColor: colors.skeleton },
});
