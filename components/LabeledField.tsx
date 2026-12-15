import { forwardRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { borders, colors, fontScaleCap, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

type LabeledFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  /** 'md' = 56pt (Account setup), 'lg' = 58pt (Sign in / password reset). */
  size?: 'md' | 'lg';
  labelStyle?: StyleProp<TextStyle>;
  /** Content before the input inside the box, e.g. the "+1" country code. */
  leading?: ReactNode;
  /** Trailing icon button, e.g. the password visibility eye. */
  action?: {
    icon: ImageSource;
    accessibilityLabel: string;
    onPress: () => void;
    /** e.g. { selected: true } while the password is revealed. */
    state?: { selected?: boolean };
  };
  /** Inline error under the box (Figma "Inline error space"); also tints the border. */
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Label-above field from "Account setup — Review your details" and "Sign in". */
export const LabeledField = forwardRef<TextInput, LabeledFieldProps>(function LabeledField(
  { label, size = 'md', labelStyle, leading, action, error, containerStyle, onFocus, onBlur, ...inputProps },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const height = size === 'lg' ? sizes.fieldAuth : sizes.fieldLarge;
  // Figma insets: 16pt on Account setup fields, 18pt on Sign in fields.
  const inset = (size === 'lg' ? spacing.lg : spacing.md) - borders.thin;
  return (
    <View style={[styles.container, size === 'lg' && styles.containerLg, containerStyle]}>
      <Text maxFontSizeMultiplier={fontScaleCap.body} style={[styles.label, labelStyle]} accessible={false}>
        {label}
      </Text>
      <View
        style={[
          styles.box,
          { minHeight: height, paddingHorizontal: inset },
          focused ? styles.boxFocused : null,
          error ? styles.boxError : null,
        ]}
      >
        {leading}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error}
          placeholderTextColor={colors.textSecondary}
          maxFontSizeMultiplier={fontScaleCap.control}
          selectionColor={colors.bgBrand}
          style={[styles.input, { minHeight: height - borders.thin * 2 }]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
        {action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.accessibilityLabel}
            hitSlop={(sizes.touchTarget - sizes.icon) / 2}
            accessibilityState={action.state}
            onPress={action.onPress}
            style={({ pressed }) => pressed && { opacity: pressedOpacity }}
          >
            <Image source={action.icon} style={styles.icon} accessible={false} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { rowGap: spacing.xxs },
  containerLg: { rowGap: spacing.xs }, // Sign in: 8pt label → field
  label: { ...typography.label, color: colors.textPrimary },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.sm,
    borderRadius: radii.field,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  boxFocused: { borderColor: colors.bgBrand },
  boxError: { borderColor: colors.textError },
  input: { ...typography.fieldValue, flex: 1, color: colors.textPrimary, paddingVertical: 0 },
  icon: { width: sizes.icon, height: sizes.icon },
  error: { ...typography.caption, color: colors.textError },
});
