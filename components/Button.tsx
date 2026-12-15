import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import {
  borders,
  colors,
  disabledOpacity,
  pressedOpacity,
  radii,
  sizes,
  maxControlFontScale,
  spacing,
  typography,
} from '@/constants/theme';
import { usePressGuard } from '@/hooks/usePressGuard';

type ButtonVariant = 'primary' | 'onboardingPrimary' | 'neutralOutline' | 'brandOutline' | 'dangerOutline' | 'secondary';

type ButtonProps = {
  label: string;
  /** May return a promise: the button ignores further taps until it settles (no double submits). */
  onPress: () => unknown;
  variant?: ButtonVariant;
  /** 'compact' = 54pt / 27 radius / 16pt label, used by the account-management frames. */
  size?: 'regular' | 'compact';
  /** 'gray' = Figma's flat #C9CCD4 disabled pill (cash-out Continue); default dims the button. */
  disabledAppearance?: 'dim' | 'gray';
  disabled?: boolean;
  /** Shows a spinner beside the label, announces "busy" and ignores taps. */
  loading?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

/** 56pt pill button — variants map 1:1 to the Figma button instances. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'regular',
  disabledAppearance = 'dim',
  disabled = false,
  loading = false,
  accessibilityHint,
  style,
}: ButtonProps) {
  const v = variants[variant];
  const guarded = usePressGuard(onPress);
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={guarded}
      style={({ pressed }) => [
        styles.base,
        size === 'compact' && styles.compact,
        v.container,
        pressed && styles.pressed,
        disabled && (disabledAppearance === 'gray' ? styles.disabledGray : styles.disabled),
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={v.label.color} /> : null}
      <Text
        maxFontSizeMultiplier={maxControlFontScale}
        style={[styles.label, size === 'compact' && styles.labelCompact, v.label]}
        numberOfLines={2}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    // minHeight (not height) so large system text grows the pill instead of clipping the label.
    minHeight: sizes.button,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.xs,
    alignSelf: 'stretch',
  },
  compact: { minHeight: sizes.buttonCompact, borderRadius: radii.pillCompact },
  label: { ...typography.button, textAlign: 'center', flexShrink: 1 },
  labelCompact: typography.cardTitle,
  pressed: { opacity: pressedOpacity },
  disabledGray: { backgroundColor: colors.bgDisabled },
  disabled: { opacity: disabledOpacity },
});

const variants = {
  primary: StyleSheet.create({
    container: { backgroundColor: colors.bgBrand },
    label: { color: colors.textInverse },
  }),
  onboardingPrimary: StyleSheet.create({
    container: { backgroundColor: colors.bgOnboardingButton },
    label: { color: colors.textInverse },
  }),
  neutralOutline: StyleSheet.create({
    container: {
      backgroundColor: colors.bgSurface,
      borderWidth: borders.regular,
      borderColor: colors.borderNeutral,
    },
    label: { color: colors.textNeutral },
  }),
  brandOutline: StyleSheet.create({
    container: {
      backgroundColor: colors.bgSurface,
      borderWidth: borders.regular,
      borderColor: colors.bgBrand,
    },
    label: { color: colors.bgBrand },
  }),
  // Figma "Button/Secondary": hairline border, brand label.
  secondary: StyleSheet.create({
    container: {
      backgroundColor: colors.bgSurface,
      borderWidth: borders.thin,
      borderColor: colors.borderDefault,
    },
    label: { color: colors.bgBrand },
  }),
  dangerOutline: StyleSheet.create({
    container: {
      backgroundColor: colors.bgSurface,
      borderWidth: borders.regular,
      borderColor: colors.danger,
    },
    label: { color: colors.danger },
  }),
} satisfies Record<ButtonVariant, unknown>;
