import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { StatementPaper } from '@/components/settings/StatementPaper';
import { colors, maxFontScaleChrome, pressedOpacity, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import { useActivity } from '@/hooks/useActivity';
import { useProfile } from '@/hooks/useProfile';
import { useSession } from '@/hooks/useSession';
import { buildStatement, statementAsText } from '@/lib/statements';
import { goBack } from '@/lib/navigation';

const shareIcon = require('@/assets/icons/settings/share.svg');

// Figma "Document viewer" (612:416): a half-size preview of the statement on a white page.
const PREVIEW_SCALE = 0.5;
const BAR_HEIGHT = scale(52);
const PAPER_MARGIN = spacing.xs + spacing.xxs * 2 - 2; // 12pt from the screen edge
const PAPER_PAD_X = spacing.xl;
const PAPER_PAD_Y = spacing.gutter;

export default function StatementViewerScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { session } = useSession();
  const { profile } = useProfile();
  const { activity, loading, failed, reload } = useActivity();

  if (!id || !/^\d{4}-\d{2}$/.test(id)) return <Redirect href="/settings/documents/statements" />;

  const holder = profile.fullName || `${profile.firstName} ${profile.lastName}`.trim() || profile.email;
  const data = buildStatement(id, activity?.cashOuts ?? [], holder, session?.user.id ?? '');

  const onShare = () =>
    Share.share({ title: `Credvan cash-out statement — ${data.title}`, message: statementAsText(data) }).catch(() =>
      Alert.alert('Couldn’t share the statement', 'Try again in a moment.'),
    );

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={{ height: insets.top }} />
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={spacing.md}
          onPress={() => goBack('/settings/documents/statements')}
          style={({ pressed }) => [styles.side, pressed && { opacity: pressedOpacity }]}
        >
          <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={styles.glyph}>‹</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={maxFontScaleChrome} accessibilityRole="header">
          {data.title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Share statement"
          hitSlop={(sizes.touchTarget - sizes.icon) / 2}
          onPress={onShare}
          style={({ pressed }) => [styles.side, styles.sideRight, pressed && { opacity: pressedOpacity }]}
        >
          <Image source={shareIcon} style={styles.share} accessible={false} />
        </Pressable>
      </View>

      <Text style={styles.previewNote}>
        Preview of your statement. Tap Share to read, save or print the full text.
      </Text>

      {/* Pinch to zoom on iOS; the text on the half-size page is small by design. */}
      <ScrollView
        maximumZoomScale={3}
        minimumZoomScale={1}
        bouncesZoom
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.pageScroll}
      >
        <View style={styles.paper} accessibilityLabel={`Cash-out statement for ${data.title}`}>
          {loading && !activity ? (
            <Text style={styles.loading} accessibilityLiveRegion="polite">
              Loading statement…
            </Text>
          ) : null}
          {failed && !activity ? (
            <View style={styles.failed} accessibilityLiveRegion="polite">
              <Text style={styles.loading} accessibilityRole="alert">
                We couldn’t load your cash-outs for this statement.
              </Text>
              <Button label="Try again" variant="brandOutline" size="compact" onPress={reload} />
            </View>
          ) : null}
          <StatementPaper data={data} scale={PREVIEW_SCALE} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgSurface },
  bar: {
    minHeight: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  side: { minWidth: sizes.touchTarget - spacing.md },
  sideRight: { alignItems: 'flex-end' },
  glyph: { ...typography.glyphBack28, fontFamily: typography.backGlyph.fontFamily, color: colors.bgBrand },
  title: { ...typography.roleTitle, fontFamily: typography.cardTitle.fontFamily, color: colors.bgBrand, flex: 1, textAlign: 'center' },
  share: { width: sizes.icon, height: sizes.icon },
  pageScroll: { paddingHorizontal: PAPER_MARGIN, paddingTop: spacing.xxs * 2 + 2, paddingBottom: spacing.gutter },
  paper: {
    paddingHorizontal: PAPER_PAD_X,
    paddingVertical: PAPER_PAD_Y,
    borderRadius: radii.checkbox + 3,
    backgroundColor: colors.bgSurface,
    shadowColor: colors.textNeutral,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  loading: { ...typography.micro, color: colors.textSecondary, marginBottom: spacing.xs },
  failed: { rowGap: spacing.xs, marginBottom: spacing.md },
  previewNote: { ...typography.caption, color: colors.textSecondary, paddingHorizontal: spacing.md, paddingBottom: spacing.xs },
});
