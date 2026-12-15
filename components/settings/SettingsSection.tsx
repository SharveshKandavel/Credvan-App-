import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

type SettingsSectionProps = { icon: ImageSource; title: string; children: ReactNode };

/** Navy card with an icon + heading and a stack of white rows (Money, Preferences, Support). */
export function SettingsSection({ icon, title, children }: SettingsSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Image source={icon} style={styles.icon} accessible={false} />
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <View style={styles.items}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    padding: spacing.gutter,
    rowGap: spacing.md,
    borderRadius: radii.card,
    backgroundColor: colors.bgBrand,
  },
  header: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.xs },
  icon: { width: sizes.iconSm, height: sizes.iconSm },
  title: { ...typography.sectionTitle, color: colors.textInverse },
  items: { rowGap: spacing.md },
});
