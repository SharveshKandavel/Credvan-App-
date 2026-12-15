import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';

import { usePressGuard } from '@/hooks/usePressGuard';
import { borders, colors, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

const chevron = require('@/assets/icons/settings/chevron-lg.svg');

type DocRowProps = {
  label: string;
  onPress: () => unknown;
  accessibilityHint?: string;
  /** Row height in Figma points: 74 (Document center / Statements), 66 or 58 (policy lists). */
  height?: number;
};

/** 74pt document row: label on the left, chevron on the right (Document center, Statements). */
export const DocRow = memo(function DocRow({
  label,
  onPress,
  accessibilityHint,
  height = sizes.docRowHeight,
}: DocRowProps) {
  const press = usePressGuard(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={press}
      style={({ pressed }) => [styles.row, { minHeight: height }, pressed && { opacity: pressedOpacity }]}
    >
      <Text style={styles.label}>{label}</Text>
      <Image source={chevron} style={styles.chevron} accessible={false} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.xs,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.docRow,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  label: { ...typography.docRow, color: colors.bgBrand, flex: 1 },
  chevron: { width: sizes.chevronMd, height: sizes.chevronMd },
});
