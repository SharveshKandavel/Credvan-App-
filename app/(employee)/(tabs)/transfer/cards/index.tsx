import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { BackHeader } from '@/components/transfer/BackHeader';
import { formButtonStyle } from '@/components/transfer/formButton';
import { RemoveCardDialog } from '@/components/transfer/RemoveCardDialog';
import { TabScreen } from '@/components/transfer/TabScreen';
import { borders, colors, pressedOpacity, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import { formatSavedExpiry, setDebitCard, useDebitCard } from '@/lib/debitCards';

const cardIcon = require('@/assets/icons/transfer/credit-card-lg.svg');

// Figma "Debit cards — Manage" (533:175) with the Connected / Empty states of 533:656
const BLOCK_GAP = spacing.xl;
const CARD_GAP = spacing.md;
const HEADER_PAD_Y = spacing.lg;

export default function DebitCardsManageScreen() {
  const card = useDebitCard();
  const [confirmRemove, setConfirmRemove] = useState(false);

  return (
    <TabScreen contentStyle={styles.content}>
      {/* Full-width header with a hairline underneath, as drawn. */}
      <View style={styles.header}>
        <BackHeader title="Debit cards" gap={0} />
      </View>

      <View style={styles.body}>
        {card ? (
          <>
            <View
              style={styles.card}
              accessible
              accessibilityLabel={`${card.brand} ending ${card.last4}, expires ${formatSavedExpiry(card)}`}
            >
              <Image source={cardIcon} style={styles.cardIcon} accessible={false} />
              <Text style={styles.cardTitle}>{`${card.brand} •••• ${card.last4}`}</Text>
              <Text style={styles.cardExpiry}>{`Expires ${formatSavedExpiry(card)}`}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/transfer/cards/add', params: { mode: 'update' } })}
              style={({ pressed }) => [styles.link, pressed && { opacity: pressedOpacity }]}
            >
              <Text style={styles.linkText}>Update card</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Asks you to confirm first"
              onPress={() => setConfirmRemove(true)}
              style={({ pressed }) => [styles.link, pressed && { opacity: pressedOpacity }]}
            >
              <Text style={[styles.linkText, { color: colors.statusDanger }]}>Remove card</Text>
            </Pressable>
            <Button
              label="Add debit card"
              onPress={() => router.push({ pathname: '/transfer/cards/add', params: { mode: 'add' } })}
              style={formButtonStyle}
            />
          </>
        ) : (
          <>
            <Text style={styles.emptyTitle} accessibilityRole="header">
              No debit cards added
            </Text>
            <Text style={styles.emptyBody}>Add an eligible debit card to receive cash-outs.</Text>
            <Button
              label="Add debit card"
              onPress={() => router.push({ pathname: '/transfer/cards/add', params: { mode: 'add' } })}
              style={formButtonStyle}
            />
          </>
        )}
      </View>

      <RemoveCardDialog
        visible={confirmRemove}
        onKeep={() => setConfirmRemove(false)}
        onRemove={() => {
          setConfirmRemove(false);
          setDebitCard(null);
        }}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0 },
  header: {
    paddingHorizontal: spacing.gutter,
    paddingBottom: HEADER_PAD_Y,
    borderBottomWidth: borders.thin,
    borderBottomColor: colors.borderDefault,
  },
  body: { paddingHorizontal: spacing.gutter, paddingTop: spacing.xs + spacing.xl, rowGap: BLOCK_GAP },
  card: {
    padding: spacing.xl,
    rowGap: CARD_GAP,
    borderRadius: radii.card,
    backgroundColor: colors.bgAccentSubtle,
  },
  cardIcon: { width: sizes.cardIcon, height: sizes.cardIcon },
  cardTitle: { ...typography.cardNumber22, color: colors.bgBrand },
  cardExpiry: { ...typography.body15, color: colors.textSecondary },
  // 44pt touch target; the negative margin keeps the Figma spacing between the two links.
  link: {
    alignSelf: 'flex-start',
    minHeight: sizes.touchTarget,
    justifyContent: 'center',
    marginVertical: -(sizes.touchTarget - scale(24)) / 2,
  },
  linkText: { ...typography.rowStrong, color: colors.bgBrand },
  emptyTitle: { ...typography.heading24, color: colors.bgBrand },
  emptyBody: { ...typography.body15, color: colors.textSecondary },
});
