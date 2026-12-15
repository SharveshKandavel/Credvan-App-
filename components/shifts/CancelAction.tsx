import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePressGuard } from '@/hooks/usePressGuard';
import { borders, colors, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

type CancelActionProps = {
  /** False inside the 24-hour window before the shift starts. */
  allowed: boolean;
  /** "Mon, Oct 12 at 4:00 PM" — shown while cancellation is still free. */
  deadlineLabel: string;
  busy: boolean;
  error?: string;
  onCancel: () => void;
};

const DIMMED_OPACITY = 0.45;

/**
 * Cancel control for a booked shift. Not in the Figma file, so it reuses the booking-action
 * layout (message above a 52pt button) with the destructive outline style from Close account.
 */
export function CancelAction({ allowed, deadlineLabel, busy, error, onCancel }: CancelActionProps) {
  const message =
    error ??
    (allowed
      ? `You can cancel for free until ${deadlineLabel}.`
      : 'Shifts can’t be canceled within 24 hours of the start time.');
  const disabled = !allowed || busy;
  const press = usePressGuard(onCancel);

  return (
    <View style={styles.wrap}>
      <Text
        style={[styles.message, error ? { color: colors.textError } : null]}
        accessibilityRole={error ? "alert" : undefined}
        accessibilityLiveRegion="polite"
      >
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cancel shift"
        accessibilityHint={allowed ? undefined : 'Not available within 24 hours of the start time'}
        accessibilityState={{ disabled, busy }}
        disabled={disabled}
        onPress={press}
        style={({ pressed }) => [
          styles.button,
          disabled && { opacity: DIMMED_OPACITY },
          pressed && { opacity: pressedOpacity },
        ]}
      >
        {busy ? (
          <ActivityIndicator color={colors.danger} />
        ) : (
          <Text style={styles.label}>Cancel shift</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { rowGap: spacing.xs },
  message: { ...typography.caption, color: colors.textSecondary },
  button: {
    minHeight: sizes.bookingButton,
    borderRadius: radii.card,
    borderWidth: borders.regular,
    borderColor: colors.danger,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.bookingCta, color: colors.danger, textAlign: 'center' },
});
