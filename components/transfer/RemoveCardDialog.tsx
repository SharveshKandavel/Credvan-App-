import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, pressedOpacity, radii, sizes, spacing, typography } from '@/constants/theme';

type RemoveCardDialogProps = {
  visible: boolean;
  onRemove: () => void;
  onKeep: () => void;
};

/** "Transfer flow/Remove debit card confirmation" (Figma 533:1082) as a centered dialog. */
export function RemoveCardDialog({ visible, onRemove, onKeep }: RemoveCardDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onKeep}>
      <View style={styles.scrim}>
        <View style={styles.dialog} accessibilityViewIsModal accessibilityRole="alert">
          <Text style={styles.title} accessibilityRole="header">
            Remove this debit card?
          </Text>
          <Text style={styles.body}>This card will no longer be available for new cash-outs.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRemove}
            style={({ pressed }) => [styles.button, styles.remove, pressed && { opacity: pressedOpacity }]}
          >
            <Text style={styles.label}>Remove card</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onKeep}
            style={({ pressed }) => [styles.button, styles.keep, pressed && { opacity: pressedOpacity }]}
          >
            <Text style={styles.label}>Keep card</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.gutter,
    backgroundColor: colors.scrim,
  },
  dialog: {
    padding: spacing.gutter,
    rowGap: spacing.md,
    borderRadius: radii.cardLg,
    backgroundColor: colors.bgSurface,
  },
  title: { ...typography.pageTitle23, color: colors.bgBrand },
  body: { ...typography.body15, color: colors.textSecondary },
  button: {
    minHeight: sizes.buttonForm,
    borderRadius: radii.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remove: { backgroundColor: colors.statusDanger },
  keep: { backgroundColor: colors.bgBrand },
  label: { ...typography.bookingCta, color: colors.textInverse, textAlign: 'center' },
});
