import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { borders, colors, fontScaleCap, radii, sizes, spacing, typography } from '@/constants/theme';

type CheckboxProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  labelStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
};

/**
 * Consent checkbox from "ONB 04 — Create Account". Figma only defines the unchecked
 * state; checked = brand fill with an inverse tick so it reads as the same control.
 */
export function Checkbox({ checked, onChange, label, labelStyle, style }: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      hitSlop={spacing.xs}
      onPress={() => onChange(!checked)}
      style={[styles.row, style]}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? (
          <Svg width={12} height={12} viewBox="0 0 12 12">
            <Path
              d="M2.5 6.2 5 8.6l4.5-5.2"
              stroke={colors.textInverse}
              strokeWidth={1.8}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        ) : null}
      </View>
      <Text maxFontSizeMultiplier={fontScaleCap.body} style={[styles.label, labelStyle]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', columnGap: spacing.sm, minHeight: sizes.touchTarget },
  box: {
    width: sizes.checkbox,
    height: sizes.checkbox,
    borderRadius: radii.checkbox,
    borderWidth: borders.regular,
    borderColor: colors.borderControl,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.bgBrand, borderColor: colors.bgBrand },
  label: { ...typography.legal, flex: 1, color: colors.textPrimary },
});
