import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { FlowHeader } from '@/components/FlowHeader';
import { Screen } from '@/components/Screen';
import { colors, designSafeArea, pressedOpacity, scale, sizes, spacing, typography } from '@/constants/theme';
import { CLOSE_REASONS, type CloseReason } from '@/lib/account';

const radioOff = require('@/assets/icons/option-radio-off.svg');
const radioOn = require('@/assets/icons/option-radio-on.svg');

// Figma "Close account — No reason / Reason selected" (361:166 / 361:192)
const HEADER_GAP = scale(30); // heading starts at y=112 here (120 on the other flows)
const HEADING_TO_SUBTITLE = scale(12);
const SUBTITLE_TO_LIST = scale(20);
const ROW_HEIGHT = scale(49);
const ROW_INSET = scale(2);
const RADIO_TO_LABEL = scale(12);
const CTA_BOTTOM_GAP = scale(88); // 874 − 786

export default function CloseAccountReasonScreen() {
  const [reason, setReason] = useState<CloseReason | null>(null);

  return (
    <Screen scroll>
      <FlowHeader title="Close account" gap={HEADER_GAP} onClose={() => router.dismissTo('/profile')} />

      <Text style={styles.heading} accessibilityRole="header">
        Before you go
      </Text>
      <Text style={styles.subtitle}>Tell us why you’re closing your account.</Text>

      <View style={styles.list} accessibilityRole="radiogroup">
        {CLOSE_REASONS.map((r) => {
          const selected = r.key === reason;
          return (
            <Pressable
              key={r.key}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={r.label}
              onPress={() => setReason(r.key)}
              style={({ pressed }) => [styles.row, pressed && { opacity: pressedOpacity }]}
            >
              <Image source={selected ? radioOn : radioOff} style={styles.radio} accessible={false} />
              <Text style={selected ? styles.labelSelected : styles.label}>{r.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Button
          size="compact"
          label="Continue"
          accessibilityHint={reason ? undefined : 'Choose a reason first'}
          disabled={!reason}
          disabledAppearance="gray"
          onPress={() => reason && router.push({ pathname: '/close-account/confirm', params: { reason } })}
        />
        <Button
          size="compact"
          variant="brandOutline"
          label="Keep my account open"
          onPress={() => router.dismissTo('/profile')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { ...typography.heading, color: colors.textPrimary },
  subtitle: { ...typography.link, color: colors.textSecondary, marginTop: HEADING_TO_SUBTITLE },
  list: { marginTop: SUBTITLE_TO_LIST },
  row: {
    minHeight: Math.max(ROW_HEIGHT, sizes.touchTarget),
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: RADIO_TO_LABEL,
    paddingLeft: ROW_INSET,
  },
  radio: { width: sizes.optionRadio, height: sizes.optionRadio },
  label: { ...typography.captionRelaxed, color: colors.textPrimary, flex: 1 },
  labelSelected: { ...typography.labelRelaxed, color: colors.textPrimary, flex: 1 },
  actions: {
    marginTop: 'auto',
    paddingTop: spacing.gutter,
    rowGap: spacing.xxs * 2,
    marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom,
  },
});
