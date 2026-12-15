import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { usePressGuard } from '@/hooks/usePressGuard';
import { borders, colors, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

const chevron = require('@/assets/icons/transfer/chevron-right.svg');

type LinkRowProps = {
  icon: ImageSource;
  title: string;
  description: string;
  onPress: () => unknown;
};

/** Bordered card row: icon, two lines of text and a chevron (Transfer overview, Settings…). */
export const LinkRow = memo(function LinkRow({ icon, title, description, onPress }: LinkRowProps) {
  const press = usePressGuard(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}`}
      onPress={press}
      style={({ pressed }) => [styles.card, pressed && { opacity: pressedOpacity }]}
    >
      <Image source={icon} style={styles.icon} accessible={false} />
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <Image source={chevron} style={styles.chevron} accessible={false} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.xxs * 2,
    padding: spacing.md,
    minHeight: sizes.touchTarget,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  icon: { width: sizes.iconMd, height: sizes.iconMd },
  text: { flex: 1, rowGap: 4 },
  title: { ...typography.cardTitle, color: colors.bgBrand },
  description: { ...typography.caption, color: colors.bgBrand },
  chevron: { width: sizes.chevronSm, height: sizes.chevronSm },
});
