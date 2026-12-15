import { memo, useCallback, useRef, useState } from 'react';
import {
  FlatList,
  PixelRatio,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { router } from 'expo-router';
import { Image, type ImageSource } from 'expo-image';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { colors, designSafeArea, fontScaleCap, scale, sizes, spacing, typography } from '@/constants/theme';

type Slide = { key: string; illustration: ImageSource; title: string; body: string };

// ONB 01–03 (Figma 158:83, 158:127, 158:162)
const SLIDES: Slide[] = [
  {
    key: 'earnings',
    illustration: require('@/assets/images/illustration-earned-wages.jpg'),
    title: 'Your earnings, within reach',
    body: 'See what you’ve earned and access eligible wages before your regular payday.',
  },
  {
    key: 'transfer',
    illustration: require('@/assets/images/illustration-pay-transfer.png'),
    title: 'Move your money when you need it',
    body: 'Transfer available earnings securely to your linked bank account or card.',
  },
  {
    key: 'premium',
    illustration: require('@/assets/images/illustration-payday-progress.png'),
    title: 'More access from eligible shifts',
    body: 'Complete a Premium Shift and access up to 80% of eligible wages the same day.',
  },
];

const PAGINATION = [
  require('@/assets/icons/pagination-active-1.svg'),
  require('@/assets/icons/pagination-active-2.svg'),
  require('@/assets/icons/pagination-active-3.svg'),
] as const;

// Figma Y positions inside "Onboarding Content" (top 64): title 280, body 418, dots 532.
const CONTENT_TOP = scale(64);
const BODY_TOP = scale(418);
const DOTS_TOP = scale(532);
const ACTIONS_BOTTOM_GAP = scale(42); // 874 − (704 + 128)
// Larger system text wraps to more lines, so the fixed-height pager grows with it (capped).
const TEXT_SCALE = Math.min(PixelRatio.getFontScale(), fontScaleCap.chrome);
const PAGER_EXTRA = Math.round((TEXT_SCALE - 1) * scale(300));

const SlidePage = memo(function SlidePage({ item, width }: { item: Slide; width: number }) {
  return (
    <View style={[styles.slide, { width }]}>
      <View style={styles.illustrationArea}>
        <Image source={item.illustration} style={styles.illustration} contentFit="contain" accessible={false} accessibilityIgnoresInvertColors />
      </View>
      <View style={styles.titleBlock}>
        <Text style={styles.title} maxFontSizeMultiplier={fontScaleCap.chrome} accessibilityRole="header">
          {item.title}
        </Text>
      </View>
      <Text style={styles.body} maxFontSizeMultiplier={fontScaleCap.chrome}>
        {item.body}
      </Text>
    </View>
  );
});

export default function WelcomeScreen() {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, next));
    setIndex(clamped);
    listRef.current?.scrollToIndex({ index: clamped, animated: true });
  };

  const onScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const next = Math.round(e.nativeEvent.contentOffset.x / width);
      setIndex(Math.max(0, Math.min(SLIDES.length - 1, next)));
    },
    [width],
  );
  const renderItem = useCallback(({ item }: { item: Slide }) => <SlidePage item={item} width={width} />, [width]);
  const getItemLayout = useCallback(
    (_: ArrayLike<Slide> | null | undefined, i: number) => ({ length: width, offset: width * i, index: i }),
    [width],
  );

  return (
    <Screen gutter={false}>
      <FlatList
        ref={listRef}
        getItemLayout={getItemLayout}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        style={[styles.pager, { height: DOTS_TOP + PAGER_EXTRA }]}
        renderItem={renderItem}
      />

      {/* Swipe-free paging for screen-reader users: swipe up/down on this control. */}
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Introduction pages"
        accessibilityValue={{ text: `Page ${index + 1} of ${SLIDES.length}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          goTo(e.nativeEvent.actionName === 'increment' ? index + 1 : index - 1)
        }
        style={styles.paginationWrap}
      >
        <Image source={PAGINATION[index]} style={styles.pagination} />
      </View>

      <View style={styles.actions}>
        <Button variant="neutralOutline" label="Sign in" onPress={() => router.push('/sign-in')} />
        <Button
          variant="onboardingPrimary"
          label="Create an account"
          onPress={() => router.push('/signup')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pager: {
    marginTop: CONTENT_TOP - designSafeArea.top,
    flexGrow: 0,
  },
  slide: { paddingHorizontal: spacing.gutter },
  illustrationArea: {
    height: sizes.onboardingIllustrationArea,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: sizes.onboardingIllustration,
  titleBlock: { minHeight: BODY_TOP - sizes.onboardingIllustrationArea },
  title: { ...typography.display, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.bodyXl, color: colors.textSecondary, textAlign: 'center' },
  paginationWrap: { alignSelf: 'center', paddingVertical: spacing.xs, marginVertical: -spacing.xs },
  pagination: sizes.pagination,
  actions: {
    marginTop: 'auto',
    marginBottom: ACTIONS_BOTTOM_GAP - designSafeArea.bottom,
    paddingHorizontal: spacing.gutter,
    rowGap: spacing.md,
  },
});
