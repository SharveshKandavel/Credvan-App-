import { StyleSheet, Text } from 'react-native';

import { colors, scale, typography } from '@/constants/theme';

// Verification frames (209:17 / 209:34 / 209:48): back glyph ends at 92, title 112, subtitle 166.
const BACK_TO_TITLE = scale(20);
const TITLE_TO_SUBTITLE = scale(16);

type VerifyHeadingProps = { title: string; subtitle: string };

/** Title + supporting copy under the back glyph on verification screens. */
export function VerifyHeading({ title, subtitle }: VerifyHeadingProps) {
  return (
    <>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.display, color: colors.textPrimary, marginTop: BACK_TO_TITLE },
  subtitle: { ...typography.bodyLg, color: colors.textSecondary, marginTop: TITLE_TO_SUBTITLE },
});
