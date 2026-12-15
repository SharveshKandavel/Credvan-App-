import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { usePressGuard } from '@/hooks/usePressGuard';
import { colors, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

const chevron = require('@/assets/icons/settings/chevron.svg');

type SettingsRowProps = {
  icon: ImageSource;
  label: string;
  onPress: () => unknown;
  /** 'light' = white row on a navy section (default); 'navy' = the Log out row. */
  tone?: 'light' | 'navy';
  accessibilityHint?: string;
};

/** One tappable row inside a Settings section: icon, label, chevron. */
export const SettingsRow = memo(function SettingsRow({
  icon,
  label,
  onPress,
  tone = 'light',
  accessibilityHint,
}: SettingsRowProps) {
  const navy = tone === 'navy';
  const press = usePressGuard(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={press}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: navy ? colors.bgBrand : colors.bgSurface },
        pressed && { opacity: pressedOpacity },
      ]}
    >
      <Image source={icon} style={styles.icon} accessible={false} />
      <Text style={[styles.label, { color: navy ? colors.textInverse : colors.textPrimary }]}>{label}</Text>
      {navy ? null : <Image source={chevron} style={styles.chevron} accessible={false} />}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.touchTarget + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.row,
  },
  icon: { width: sizes.iconRow, height: sizes.iconRow },
  label: { ...typography.linkStrong, flex: 1 },
  chevron: { width: sizes.chevronSm, height: sizes.chevronSm },
});
