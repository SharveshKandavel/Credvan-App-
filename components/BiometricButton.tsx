import { Alert, Platform, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';

import { borders, colors, pressedOpacity, radii, scale, sizes, spacing, typography } from '@/constants/theme';

const faceIdIcon = require('@/assets/icons/face-id.svg');
const userCheckIcon = require('@/assets/icons/user-round-check.svg');

// "Face ID" is Apple-only; Android devices use fingerprint or face unlock.
const LABEL = Platform.OS === 'ios' ? 'Sign in with Face ID' : 'Sign in with biometrics';

type BiometricButtonProps = {
  /**
   * 'brand' = "Sign in with phone" (1.5pt brand border, Face ID glyph, centered row).
   * 'neutral' = "Sign in" (1pt default border, user-check icon pinned left, label centered).
   */
  variant?: 'brand' | 'neutral';
  style?: StyleProp<ViewStyle>;
};

/**
 * "Secondary auth / Face ID" outline button from the Sign in frames. Biometric sign-in needs a
 * saved session first, so until "Manage security" is built it explains how to turn it on.
 */
export function BiometricButton({ variant = 'brand', style }: BiometricButtonProps) {
  const neutral = variant === 'neutral';
  const onPress = () =>
    Alert.alert(
      'Biometric sign-in isn’t set up',
      'Sign in with your password first, then turn it on in Manage security.',
    );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={LABEL}
      accessibilityHint="Explains how to turn on biometric sign-in"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        neutral ? styles.neutral : styles.brand,
        style,
        pressed && { opacity: pressedOpacity },
      ]}
    >
      <Image source={neutral ? userCheckIcon : faceIdIcon} style={styles.icon} accessible={false} />
      <Text style={[styles.label, neutral && styles.labelFill]} numberOfLines={2}>{LABEL}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: sizes.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurface,
  },
  brand: {
    columnGap: spacing.md,
    borderWidth: borders.regular,
    borderColor: colors.bgBrand,
  },
  // Figma 255:19: 16pt inset, 12pt gap, label fills the remaining width and centers.
  neutral: {
    columnGap: scale(12),
    paddingHorizontal: spacing.md,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
  },
  icon: { width: sizes.iconMd, height: sizes.iconMd },
  label: { ...typography.button, color: colors.bgBrand, flexShrink: 1 },
  labelFill: { flex: 1, textAlign: 'center' },
});
