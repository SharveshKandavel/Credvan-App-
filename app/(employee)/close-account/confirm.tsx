import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { FlowHeader } from '@/components/FlowHeader';
import { Screen } from '@/components/Screen';
import { borders, colors, radii, scale, spacing, typography } from '@/constants/theme';
import {
  AccountFailure,
  BLOCKER_COPY,
  closeAccount,
  finishAccountClosure,
  isCloseReason,
  type CloseBlocker,
} from '@/lib/account';

// Figma "Close account — Confirm closure" (361:218)
const HEADER_GAP = spacing.xl;
const CONTENT_GAP = spacing.md;
const CARD_PAD = spacing.lg;
const CARD_GAP = spacing.xxs * 2; // 12
const ACTIONS_GAP = spacing.xxs * 2;

export default function CloseAccountConfirmScreen() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const [busy, setBusy] = useState(false);
  const [blockers, setBlockers] = useState<CloseBlocker[]>([]);
  const [error, setError] = useState<string>();

  // Opened without a reason (deep link / reload): start from the first step.
  if (!isCloseReason(reason)) return <Redirect href="/close-account" />;

  const onClose = async () => {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    setBlockers([]);
    try {
      const result = await closeAccount(reason);
      if (result.status === 'closed') {
        router.replace('/account-closed');
        void finishAccountClosure();
        return;
      }
      setBlockers(result.blockers);
    } catch (e) {
      setError(e instanceof AccountFailure ? e.message : 'Something went wrong, so your account is still open. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <FlowHeader title="Close account" gap={HEADER_GAP} onClose={() => router.dismissTo('/profile')} />

      <View style={styles.content}>
        <Text style={styles.heading} accessibilityRole="header">
          Are you sure?
        </Text>
        <Text style={styles.lead}>
          You’ll no longer be able to access your Credvan account or use Credvan services.
        </Text>

        <View style={styles.policy}>
          <Text style={styles.policyTitle}>What happens when you close your account</Text>
          <Text style={styles.policyText}>
            You’ll lose access to cashing out your earnings and booking Premium Shifts through Credvan.
          </Text>
          <Text style={styles.policyText}>
            Certain information may be retained for legal, security, fraud prevention, and
            recordkeeping purposes. See our Privacy Policy for details.
          </Text>
          <Text style={styles.policySubtitle}>Before you close your account</Text>
          <Text style={styles.policyText}>
            Any pending transfers or outstanding account activity must be resolved before your account
            can be closed. If anything needs your attention, we’ll show you what to resolve.
          </Text>
        </View>

        {blockers.length > 0 ? (
          <View style={styles.blocked} accessibilityLiveRegion="polite" accessibilityRole="alert">
            <Text style={styles.blockedTitle}>Before you can close your account</Text>
            {blockers.map((b) => (
              <Text key={b} style={styles.blockedText}>
                {`•  ${BLOCKER_COPY[b]}`}
              </Text>
            ))}
          </View>
        ) : null}
        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>

      <View style={styles.actions}>
        <Button
          size="compact"
          variant="dangerOutline"
          label="Close my account"
          accessibilityHint="Permanently closes your Credvan account"
          loading={busy}
          onPress={onClose}
        />
        <Button
          size="compact"
          label="Keep my account open"
          disabled={busy}
          onPress={() => router.dismissTo('/profile')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { rowGap: CONTENT_GAP },
  heading: { ...typography.heading, color: colors.textPrimary },
  lead: { ...typography.link, color: colors.textSecondary },
  policy: {
    padding: CARD_PAD,
    rowGap: CARD_GAP,
    borderRadius: radii.card,
    backgroundColor: colors.bgApp,
  },
  policyTitle: { ...typography.bodySmStrong, color: colors.textPrimary },
  policyText: { ...typography.caption, lineHeight: scale(20), color: colors.textSecondary },
  policySubtitle: { ...typography.labelRelaxed, color: colors.textPrimary },
  blocked: {
    padding: CARD_PAD,
    rowGap: spacing.xs,
    borderRadius: radii.card,
    borderWidth: borders.regular,
    borderColor: colors.danger,
    backgroundColor: colors.bgSurface,
  },
  blockedTitle: { ...typography.bodySmStrong, color: colors.danger },
  blockedText: { ...typography.caption, lineHeight: scale(20), color: colors.textPrimary },
  error: { ...typography.caption, color: colors.textError },
  actions: { marginTop: HEADER_GAP, rowGap: ACTIONS_GAP, marginBottom: spacing.gutter },
});
