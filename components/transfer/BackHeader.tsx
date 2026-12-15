import { Pressable, StyleSheet, Text, View } from 'react-native';
import { goBack } from '@/lib/navigation';
import { usePressGuard } from '@/hooks/usePressGuard';
import { Image } from 'expo-image';

import { colors, designSafeArea, fontScaleCap, pressedOpacity, scale, sizes, spacing, typography } from '@/constants/theme';

const arrowLeft = require('@/assets/icons/transfer/arrow-left.svg');

type BackHeaderProps = {
  title: string;
  /** 'lg' = 23pt page title (most Transfer frames); 'md' = 18pt (the bank explainer). */
  size?: 'lg' | 'md';
  onBack?: () => void;
  /** Space under the header row; Figma varies it per frame. */
  gap?: number;
};

// Figma: arrow + title row sits at y=62, the status bar's bottom edge on the reference device.
const TOP = Math.max(scale(62) - designSafeArea.top, spacing.sm);

/** "←  Title" header used by the Transfer sub-screens, padded to a 44pt touch target. */
export function BackHeader({ title, size = 'lg', onBack = goBack, gap = scale(18) }: BackHeaderProps) {
  const back = usePressGuard(onBack);
  const slop = (sizes.touchTarget - sizes.iconMd) / 2;
  return (
    <View style={[styles.row, { marginBottom: gap }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={slop}
        onPress={back}
        style={({ pressed }) => pressed && { opacity: pressedOpacity }}
      >
        <Image source={arrowLeft} style={styles.arrow} accessible={false} />
      </Pressable>
      {title ? (
        <Text style={size === 'lg' ? styles.titleLg : styles.titleMd} numberOfLines={2}
          maxFontSizeMultiplier={fontScaleCap.control}
          accessibilityRole="header"
        >
          {title}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: TOP, flexDirection: 'row', alignItems: 'center', columnGap: spacing.xxs * 2 },
  arrow: { width: sizes.iconMd, height: sizes.iconMd },
  titleLg: { ...typography.pageTitle23, color: colors.bgBrand, flex: 1 },
  titleMd: { ...typography.headerTitle, fontFamily: typography.heading.fontFamily, color: colors.bgBrand, flex: 1 },
});
