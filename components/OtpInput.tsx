import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { borders, colors, fontScaleCap, radii, sizes, spacing, typography } from '@/constants/theme';

export const OTP_LENGTH = 6;

type OtpInputProps = {
  value: string;
  onChange: (digits: string) => void;
  autoFocus?: boolean;
  /** Red borders after a rejected code. */
  invalid?: boolean;
};

/**
 * Six 49×56 code boxes. A single hidden TextInput owns the value so paste and
 * iOS/Android one-time-code autofill work; the box at the cursor gets the 2pt brand border.
 */
export function OtpInput({ value, onChange, autoFocus = true, invalid = false }: OtpInputProps) {
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(autoFocus);
  const activeIndex = Math.min(value.length, OTP_LENGTH - 1);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Verification code, ${OTP_LENGTH} digits`}
      accessibilityValue={{ text: `${value.length} of ${OTP_LENGTH} digits entered` }}
      accessibilityHint="Double tap to type the code"
      onPress={() => inputRef.current?.focus()}
      style={styles.row}
    >
      {Array.from({ length: OTP_LENGTH }, (_, i) => {
        const active = focused && i === activeIndex;
        return (
          <View
            key={i}
            importantForAccessibility="no-hide-descendants"
            style={[styles.box, active && styles.boxActive, invalid && styles.boxInvalid]}
          >
            <Text style={styles.digit} maxFontSizeMultiplier={fontScaleCap.chrome}>{value[i] ?? ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, OTP_LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        accessibilityLabel={`Verification code, ${OTP_LENGTH} digits`}
        accessibilityHint={invalid ? 'The code was not accepted. Enter it again.' : undefined}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        // Keep one-time codes out of the keyboard's learned words and suggestions.
        autoCorrect={false}
        spellCheck={false}
        // No maxLength: a pasted "123-456" would be cut to 5 digits before we strip the dash.
        // onChangeText already keeps digits only and caps at OTP_LENGTH.
        selectTextOnFocus
        caretHidden
        importantForAccessibility="no"
        accessibilityElementsHidden
        returnKeyType="done"
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', columnGap: spacing.sm },
  box: {
    width: sizes.codeBoxWidth,
    minHeight: sizes.button,
    borderRadius: radii.codeBox,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderWidth: borders.thick, borderColor: colors.bgBrand },
  boxInvalid: { borderColor: colors.textError },
  digit: { ...typography.title, color: colors.textPrimary },
  hiddenInput: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
