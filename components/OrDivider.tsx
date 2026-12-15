import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { borders, colors, spacing, typography } from '@/constants/theme';

/** "———— or ————" separator from "Sign in with phone". */
export function OrDivider({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.row, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.line} />
      <Text style={styles.label}>or</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  line: { flex: 1, height: borders.thin, backgroundColor: colors.borderDefault },
  label: {
    ...typography.linkSm,
    fontFamily: typography.caption.fontFamily,
    color: colors.textSecondary,
    paddingHorizontal: spacing.xl,
  },
});
