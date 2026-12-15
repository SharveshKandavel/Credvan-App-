import { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { borders, colors, fontScaleCap, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  placeholder: string;
  /** Trailing icon button, e.g. the password visibility eye. */
  action?: {
    icon: ImageSource;
    accessibilityLabel: string;
    onPress: () => void;
    /** e.g. { selected: true } while the password is revealed. */
    state?: { selected?: boolean };
  };
  /** Inline error shown under the field (Figma "Inline error space"); also tints the border. */
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Placeholder-labelled field from "ONB 04 — Create Account" (height raised for touch, see sizes.field). */
export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { placeholder, action, error, containerStyle, onFocus, onBlur, ...inputProps },
  ref,
) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={containerStyle}>
      <View style={[styles.box, focused ? styles.boxFocused : null, error ? styles.boxError : null]}>
        <TextInput
          ref={ref}
          accessibilityLabel={placeholder}
          accessibilityHint={error}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          maxFontSizeMultiplier={fontScaleCap.control}
          selectionColor={colors.bgBrand}
          style={styles.input}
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
  box: {
    minHeight: sizes.field,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.sm,
    paddingHorizontal: spacing.lg - borders.regular,
    borderRadius: radii.field,
    borderWidth: borders.regular,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  boxFocused: { borderColor: colors.bgBrand },
  boxError: { borderColor: colors.textError },
  input: {
    // Figma types at 13pt; 15pt (the Figma fieldValue style) keeps entered text legible.
    ...typography.fieldValue,
    flex: 1,
    alignSelf: 'stretch',
    minHeight: sizes.touchTarget,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  icon: { width: sizes.icon, height: sizes.icon },
  error: { ...typography.caption, color: colors.textError, marginTop: spacing.xxs },
});
