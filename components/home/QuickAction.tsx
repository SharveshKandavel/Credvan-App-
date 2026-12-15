import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import {
  borders,
  colors,
  fontScaleCap,
  pressedOpacity,
  radii,
  shadows,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';

type QuickActionProps = {
  label: string;
  onPress: () => void;
  /** Image icon; omit to render `glyph` (the Get Help "?"). */
  icon?: ImageSource;
  glyph?: string;
};

/** One of the three 110×90 shortcut tiles on Home. */
export const QuickAction = memo(function QuickAction({ label, onPress, icon, glyph }: QuickActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && { opacity: pressedOpacity }]}
    >
      <View style={styles.iconBox}>
        {icon ? (
          <Image source={icon} style={styles.icon} accessible={false} />
        ) : (
          <Text style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no">
            {glyph}
          </Text>
        )}
      </View>
      <Text
        style={styles.label}
        numberOfLines={2}
        textBreakStrategy="simple"
        maxFontSizeMultiplier={fontScaleCap.chrome}
      >
        {label}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: sizes.quickAction,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    rowGap: spacing.xs,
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
    backgroundColor: colors.bgAccentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  icon: { width: sizes.iconMd, height: sizes.iconMd },
  glyph: { ...typography.stat, color: colors.bgBrand, textAlign: 'center' },
  label: { ...typography.label, color: colors.textPrimary },
});
