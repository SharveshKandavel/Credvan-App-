import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { NotificationCard } from '@/components/notifications/NotificationCard';
import {
  colors,
  fontScaleCap,
  pressedOpacity,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useNotifications } from '@/hooks/useNotifications';
import { groupNotifications } from '@/lib/notifications';
import { goBack } from '@/lib/navigation';

const chevronLeft = require('@/assets/icons/notifications/chevron-left.svg');
const checkIcon = require('@/assets/icons/notifications/check.svg');
const bellIcon = require('@/assets/icons/notifications/bell.svg');

// Figma "Notifications — Updates / Empty / Mark all as read" (365:18 / 365:66 / 475:18)
const HEADER_TOP = scale(8);
const HEADER_BOTTOM = scale(12);
const HEADER_GAP = scale(8);
const CONTENT_PAD_X = spacing.xl;
const CONTENT_PAD_Y = spacing.md;
const GROUP_GAP = spacing.md;
const CARD_GAP = scale(12);
const EMPTY_BOTTOM = scale(120);
const EMPTY_TEXT_GAP = scale(12);
const DISABLED_BUTTON_OPACITY = 0.35;
const DISABLED_CAPTION_OPACITY = 0.45;

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const { items, loading, failed, reload, unreadCount, markRead, markAllRead } = useNotifications();
  const groups = useMemo(() => groupNotifications(items), [items]);
  const canMarkAll = unreadCount > 0;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      {/* Light strip behind the status bar; the blue header starts below it, as in Figma. */}
      <View style={{ height: insets.top, backgroundColor: colors.bgApp }} />

      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={(sizes.touchTarget - sizes.headerAction) / 2}
            onPress={() => goBack()}
            style={({ pressed }) => [styles.circle, pressed && { opacity: pressedOpacity }]}
          >
            <Image source={chevronLeft} style={styles.chevron} accessible={false} />
          </Pressable>

          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={fontScaleCap.chrome}>
            Notifications
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mark all as read"
            accessibilityState={{ disabled: !canMarkAll }}
            disabled={!canMarkAll}
            hitSlop={(sizes.touchTarget - sizes.headerAction) / 2}
            onPress={markAllRead}
            style={({ pressed }) => [
              styles.circle,
              !canMarkAll && { opacity: DISABLED_BUTTON_OPACITY },
              pressed && { opacity: pressedOpacity },
            ]}
          >
            {canMarkAll ? <Image source={checkIcon} style={styles.check} accessible={false} /> : null}
          </Pressable>
        </View>

        {/* Same action as the circle button; hidden from screen readers so it isn't announced twice. */}
        <Pressable
          accessibilityElementsHidden
          importantForAccessibility="no"
          disabled={!canMarkAll}
          // 18pt text: extend to a 44pt target without reaching the circle button above.
          hitSlop={{ top: 4, bottom: 22, left: spacing.md, right: spacing.xs }}
          onPress={markAllRead}
          style={styles.captionPress}
        >
          <Text style={[styles.caption, !canMarkAll && { opacity: DISABLED_CAPTION_OPACITY }]}>
            Mark all as read
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.bgBrand} accessibilityLabel="Loading notifications" />
        </View>
      ) : failed && groups.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyCard}>
            <View style={styles.emptyText}>
              <Text style={styles.emptyTitle} accessibilityRole="header">
                We couldn’t load your updates
              </Text>
              <Text style={styles.emptyBody} accessibilityLiveRegion="polite">
                Check your connection, then try again.
              </Text>
            </View>
            <Button label="Try again" variant="brandOutline" size="compact" onPress={reload} style={styles.retry} />
          </View>
        </View>
      ) : groups.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyCard}>
            <View style={styles.bellCircle}>
              <Image source={bellIcon} style={styles.bell} accessible={false} />
            </View>
            <View style={styles.emptyText}>
              <Text style={styles.emptyTitle} accessibilityRole="header">
                You’re all caught up
              </Text>
              <Text style={styles.emptyBody}>
                Updates about your transfers, earnings, shifts, and account will appear here.
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: CONTENT_PAD_Y + insets.bottom }]}
          showsVerticalScrollIndicator={false}
        >
          {groups.map((group) => (
            <View key={group.key} style={styles.group}>
              <Text style={styles.groupTitle} accessibilityRole="header">
                {group.title}
              </Text>
              {group.items.map((item) => (
                <NotificationCard key={item.id} item={item} onPress={markRead} />
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp },
  header: {
    paddingTop: HEADER_TOP,
    paddingBottom: HEADER_BOTTOM,
    paddingHorizontal: spacing.gutter,
    rowGap: HEADER_GAP,
    backgroundColor: colors.bgBrand,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  circle: {
    width: sizes.headerAction,
    height: sizes.headerAction,
    borderRadius: radii.full,
    backgroundColor: colors.bgAccentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: { width: sizes.iconSm, height: sizes.iconSm },
  check: { width: sizes.icon, height: sizes.icon },
  title: { ...typography.greeting, color: colors.textInverse },
  captionPress: { alignSelf: 'flex-end' },
  caption: { ...typography.helper, color: colors.textInverse, textAlign: 'right' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: CONTENT_PAD_X, paddingTop: CONTENT_PAD_Y, rowGap: GROUP_GAP },
  group: { rowGap: CARD_GAP },
  groupTitle: { ...typography.notifGroup, color: colors.textSecondary },
  empty: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: CONTENT_PAD_Y,
    paddingBottom: EMPTY_BOTTOM,
    paddingHorizontal: CONTENT_PAD_X,
  },
  emptyCard: { alignItems: 'center', rowGap: spacing.gutter, padding: spacing.gutter },
  bellCircle: {
    width: sizes.emptyBell,
    height: sizes.emptyBell,
    borderRadius: radii.full,
    backgroundColor: colors.bgAccentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bell: { width: sizes.iconXl, height: sizes.iconXl },
  retry: { minWidth: scale(160) },
  emptyText: { alignSelf: 'stretch', alignItems: 'center', rowGap: EMPTY_TEXT_GAP },
  emptyTitle: { ...typography.emptyTitle, color: colors.bgBrand, textAlign: 'center' },
  emptyBody: { ...typography.bodySmRelaxed, color: colors.textSecondary, textAlign: 'center' },
});
