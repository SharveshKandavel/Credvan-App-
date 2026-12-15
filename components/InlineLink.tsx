import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { usePressGuard } from '@/hooks/usePressGuard';
import { colors, pressedOpacity, sizes, spacing } from '@/constants/theme';

type InlineLinkProps = {
  prompt: string;
  linkLabel: string;
  onPress: () => unknown;
  /** Base type style; prompt and link share size/line-height. */
  textStyle: TextStyle;
  linkStyle?: StyleProp<TextStyle>;
  promptStyle?: StyleProp<TextStyle>;
  /** Space between prompt and link (Figma uses two spaces ≈ 8pt). */
  gap?: number;
  /** Greys the link and ignores taps (e.g. a resend cooldown). */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** "Prompt?  Link" row, e.g. "Already have an account?  Sign in". */
export function InlineLink({
  prompt,
  linkLabel,
  onPress,
  textStyle,
  linkStyle,
  promptStyle,
  gap = spacing.xs,
  disabled = false,
  style,
}: InlineLinkProps) {
  const lineHeight = textStyle.lineHeight ?? 0;
  const slop = Math.max(0, (sizes.touchTarget - lineHeight) / 2);
  const press = usePressGuard(onPress);
  return (
    <View style={[styles.row, { columnGap: gap }, style]}>
      <Text style={[textStyle, styles.prompt, promptStyle]}>{prompt}</Text>
      <Pressable
        accessibilityRole="link"
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={{ top: slop, bottom: slop, left: 4, right: 4 }}
        onPress={press}
        style={({ pressed }) => pressed && { opacity: pressedOpacity }}
      >
        <Text style={[textStyle, styles.link, linkStyle, disabled && styles.linkDisabled]}>{linkLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  prompt: { color: colors.textMuted },
  link: { color: colors.textLink },
  linkDisabled: { color: colors.textSecondary },
});
