import { Pressable, StyleSheet, Text, View } from 'react-native';
import { goBack } from '@/lib/navigation';
import { usePressGuard } from '@/hooks/usePressGuard';

import { colors, fontScaleCap, pressedOpacity, sizes, spacing, typography } from '@/constants/theme';

type GlyphHeaderProps = {
  title: string;
  /** 'md' = 20pt title (Document center); 'sm' = 18pt (policy screens). */
  titleSize?: 'md' | 'sm';
  onBack?: () => void;
  /** Space under the header; Figma uses 16 on Document center / Statements. */
  gap?: number;
};

/** "‹  Title" header (28pt glyph, 20pt semibold title) used across the Settings sub-screens. */
export function GlyphHeader({
  title,
  titleSize = 'md',
  onBack = goBack,
  gap = spacing.md,
}: GlyphHeaderProps) {
  const back = usePressGuard(onBack);
  const slop = Math.max(0, (sizes.touchTarget - typography.glyphBack28.lineHeight) / 2);
  return (
    <View style={[styles.row, { paddingBottom: gap }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={{ top: slop, bottom: slop, left: spacing.md, right: spacing.xs }}
        onPress={back}
        style={({ pressed }) => pressed && { opacity: pressedOpacity }}
      >
        <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={styles.glyph}>‹</Text>
      </Pressable>
      <Text style={[styles.title, titleSize === 'sm' && styles.titleSm]} numberOfLines={2}
        maxFontSizeMultiplier={fontScaleCap.control}
        accessibilityRole="header"
      >
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.xxs * 2, paddingTop: spacing.xxs * 2 },
  glyph: { ...typography.glyphBack28, color: colors.bgBrand },
  title: { ...typography.sectionTitle, color: colors.bgBrand, flex: 1 },
  titleSm: { ...typography.headerTitle },
});
