import { Pressable, StyleSheet, Text } from 'react-native';
import { goBack } from '@/lib/navigation';
import { usePressGuard } from '@/hooks/usePressGuard';

import {
  colors,
  designSafeArea,
  pressedOpacity,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';

const GLYPH_WIDTH = scale(28);
const GLYPH_TOP = scale(56); // Figma Y of the ‹ glyph
const hitSlopV = (sizes.touchTarget - typography.backGlyph.lineHeight) / 2;

type BackButtonProps = { onPress?: () => void };

/** The "‹" glyph header used on verification frames, padded to a 44pt touch target. */
export function BackButton({ onPress = goBack }: BackButtonProps) {
  const press = usePressGuard(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={{
        top: hitSlopV,
        bottom: hitSlopV,
        left: hitSlopV,
        right: sizes.touchTarget - GLYPH_WIDTH,
      }}
      onPress={press}
      style={({ pressed }) => [styles.button, pressed && { opacity: pressedOpacity }]}
    >
      <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={styles.glyph}>‹</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // Never closer than 10pt below the safe area (Figma's 56pt offset assumes a 62pt inset).
    marginTop: Math.max(GLYPH_TOP - designSafeArea.top, spacing.sm),
    width: GLYPH_WIDTH,
    alignSelf: 'flex-start',
  },
  glyph: { ...typography.backGlyph, color: colors.textPrimary },
});
