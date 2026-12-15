import { Pressable, StyleSheet, Text, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { usePressGuard } from '@/hooks/usePressGuard';
import { colors, pressedOpacity, sizes, typography } from '@/constants/theme';

type TextLinkProps = {
  label: string;
  onPress: () => unknown;
  textStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
};

/** Standalone brand text link ("Use email instead", "Forgot password?"), padded to 44pt. */
export function TextLink({ label, onPress, textStyle, style }: TextLinkProps) {
  const slop = Math.max(0, (sizes.touchTarget - typography.linkSm.lineHeight) / 2);
  const press = usePressGuard(onPress);
  return (
    <Pressable
      accessibilityRole="link"
      hitSlop={{ top: slop, bottom: slop, left: 4, right: 4 }}
      onPress={press}
      style={({ pressed }) => [styles.base, style, pressed && { opacity: pressedOpacity }]}
    >
      <Text style={[styles.label, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: 'flex-start' },
  label: { ...typography.linkSm, color: colors.bgBrand },
});
