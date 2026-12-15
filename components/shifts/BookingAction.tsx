import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePressGuard } from '@/hooks/usePressGuard';
import { colors, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

export type BookingState = 'ready' | 'confirming' | 'unavailable' | 'overlap';

type BookingActionProps = {
  state: BookingState;
  /** Shown instead of the default message, e.g. a network error after a failed attempt. */
  error?: string;
  onAccept: () => void;
  onFindAnother: () => void;
};

const MESSAGES: Record<BookingState, string> = {
  ready: 'Review the shift details before confirming your booking.',
  confirming: 'Review the shift details before confirming your booking.',
  unavailable: 'This shift is no longer available.',
  overlap: 'You already have a booking that overlaps this shift.',
};

const DIMMED_OPACITY = 0.45;

/** "Premium Shifts/Booking action": Ready, Confirming, Unavailable and Overlap (Figma 488:4581). */
export function BookingAction({ state, error, onAccept, onFindAnother }: BookingActionProps) {
  const message = error ?? MESSAGES[state];
  const dimmed = state === 'confirming' || state === 'overlap';
  const label =
    state === 'confirming' ? 'Confirming booking' : state === 'unavailable' ? 'Find another shift' : 'Accept shift';
  const onPress = usePressGuard(state === 'ready' ? onAccept : state === 'unavailable' ? onFindAnother : undefined);

  return (
    <View style={styles.wrap}>
      <Text
        style={[styles.message, error ? { color: colors.textError } : null]}
        accessibilityRole={error ? 'alert' : undefined}
        accessibilityLiveRegion="polite"
      >
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={state === 'ready' ? 'Books this shift for you' : undefined}
        accessibilityState={{ disabled: dimmed, busy: state === 'confirming' }}
        disabled={dimmed}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          dimmed && { opacity: DIMMED_OPACITY },
          pressed && { opacity: pressedOpacity },
        ]}
      >
        {state === 'confirming' ? (
          <ActivityIndicator color={colors.textInverse} />
        ) : (
          <Text style={styles.label}>{label}</Text>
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
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.bookingCta, color: colors.textInverse, textAlign: 'center' },
});
