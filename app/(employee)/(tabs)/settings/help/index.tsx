import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image, type ImageSource } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  borders,
  colors,
  pressedOpacity,
  radii,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { usePressGuard } from '@/hooks/usePressGuard';
import { HELP_TOPICS } from '@/lib/help';
import { goBack } from '@/lib/navigation';

const chevron = require('@/assets/icons/settings/chevron.svg');
const chat = require('@/assets/icons/settings/chat.svg');

// Figma "Help center" (612:571)
const HEADER_BOTTOM = spacing.xl;
const CARD_GAP = spacing.xxs * 2; // 12

type TopicRowProps = { slug: string; title: string; icon: ImageSource };

const TopicRow = memo(function TopicRow({ slug, title, icon }: TopicRowProps) {
  const open = usePressGuard(() => router.push({ pathname: '/settings/help/[topic]', params: { topic: slug } }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={open}
      style={({ pressed }) => [styles.card, pressed && { opacity: pressedOpacity }]}
    >
      <View style={styles.iconBox}>
        <Image source={icon} style={styles.icon} accessible={false} />
      </View>
      <Text style={styles.label}>{title}</Text>
      <Image source={chevron} style={styles.chevron} accessible={false} />
    </Pressable>
  );
});

export default function HelpCenterScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm, paddingBottom: HEADER_BOTTOM }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={(sizes.touchTarget - sizes.headerAction) / 2}
          onPress={() => goBack('/settings')}
          style={({ pressed }) => [styles.back, pressed && { opacity: pressedOpacity }]}
        >
          <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={styles.backGlyph}>
            ‹
          </Text>
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          Help center
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: sizes.chatFab.height + spacing.gutter * 2 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {HELP_TOPICS.map((topic) => (
          <TopicRow key={topic.slug} slug={topic.slug} title={topic.title} icon={topic.icon} />
        ))}
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Chat with Credvan Support"
        accessibilityHint="Opens a chat with our support team"
        onPress={() => router.push('/support-chat')}
        style={({ pressed }) => [
          styles.fab,
          { bottom: spacing.gutter + insets.bottom },
          pressed && { opacity: pressedOpacity },
        ]}
      >
        <Image source={chat} style={styles.fabIcon} accessible={false} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgSurface },
  header: { flexDirection: 'row', alignItems: 'center', columnGap: CARD_GAP, paddingHorizontal: spacing.gutter },
  back: {
    width: sizes.headerAction,
    height: sizes.headerAction,
    borderRadius: radii.full,
    backgroundColor: colors.bgAccentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backGlyph: { ...typography.sectionTitle, color: colors.bgBrand },
  title: { ...typography.heading, color: colors.bgBrand },
  list: { paddingHorizontal: spacing.gutter, rowGap: CARD_GAP },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: CARD_GAP,
    padding: spacing.md,
    borderRadius: radii.docRow,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  iconBox: {
    width: sizes.helpIconBox,
    height: sizes.helpIconBox,
    borderRadius: radii.row,
    backgroundColor: colors.bgAccentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: sizes.iconSm, height: sizes.iconSm },
  label: { ...typography.linkStrong, color: colors.textPrimary, flex: 1 },
  chevron: { width: sizes.chevronSm, height: sizes.chevronSm },
  fab: {
    position: 'absolute',
    left: spacing.gutter,
    width: sizes.chatFab.width,
    height: sizes.chatFab.height,
    borderRadius: sizes.chatFab.height / 2,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabIcon: { width: sizes.chatFabIcon.width, height: sizes.chatFabIcon.height },
});
