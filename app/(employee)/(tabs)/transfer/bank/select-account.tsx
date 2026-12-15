import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { BackHeader } from '@/components/transfer/BackHeader';
import { formButtonStyle } from '@/components/transfer/formButton';
import { TabScreen } from '@/components/transfer/TabScreen';
import {
  borders,
  colors,
  pressedOpacity,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { confirmAccount, findBank, listAccounts, type BankAccount } from '@/lib/banks';
import { setLinkedBank } from '@/lib/linkedBank';

const landmark = require('@/assets/icons/transfer/landmark-search.svg');
const chevron = require('@/assets/icons/transfer/chevron-right.svg');

type Phase = 'loading' | 'ready' | 'saving' | 'error';

// Figma "Bank account — Select account" (533:173) and its states (533:572)
const BLOCK_GAP = spacing.xl;
const HEADER_GAP = scale(32);

export default function SelectAccountScreen() {
  const { bankId } = useLocalSearchParams<{ bankId?: string }>();
  const bank = findBank(bankId);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [attempt, setAttempt] = useState(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    if (!bank) return;
    listAccounts(bank.id)
      .then((list) => {
        if (!alive.current) return;
        setAccounts(list);
        setPhase('ready');
      })
      .catch(() => {
        if (alive.current) setPhase('error');
      });
    return () => {
      alive.current = false;
    };
  }, [bank, attempt]);

  // Opened without a bank (deep link / reload): start from the search.
  if (!bank) return <Redirect href="/transfer/bank/search" />;

  const selected = accounts.find((a) => a.id === selectedId);

  const retry = () => {
    setPhase('loading');
    setSelectedId(null);
    setAttempt((n) => n + 1);
  };

  const onConfirm = async () => {
    if (!selected || phase !== 'ready') return;
    setPhase('saving');
    try {
      await confirmAccount();
      setLinkedBank({ institutionName: bank.name, accountType: selected.type, mask: selected.mask });
      router.replace('/transfer/bank/linked');
    } catch {
      if (alive.current) setPhase('error');
    }
  };

  return (
    <TabScreen contentStyle={styles.content}>
      <BackHeader title="Select account" gap={HEADER_GAP - BLOCK_GAP} />

      <Text style={styles.heading} accessibilityRole="header">
        Choose your account
      </Text>
      <Text style={styles.subtitle}>Select the account you want to link for cash-outs.</Text>

      {phase === 'loading' ? (
        <Text style={styles.loading} accessibilityLiveRegion="polite">
          Loading eligible accounts…
        </Text>
      ) : phase === 'error' ? (
        <>
          <Text style={styles.error} accessibilityLiveRegion="polite" accessibilityRole="alert">
            We couldn’t connect your account. Check your connection, then try again.
          </Text>
          <Button label="Try again" onPress={retry} style={formButtonStyle} />
        </>
      ) : (
        <>
          <View accessibilityRole="radiogroup" style={styles.list}>
            {accounts.map((account) => {
              const isSelected = account.id === selectedId;
              const title = `${account.type} •••• ${account.mask}`;
              return (
                <Pressable
                  key={account.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected, disabled: phase === 'saving' }}
                  accessibilityLabel={title}
                  disabled={phase === 'saving'}
                  onPress={() => setSelectedId(account.id)}
                  style={({ pressed }) => [styles.card, pressed && { opacity: pressedOpacity }]}
                >
                  <Image source={landmark} style={styles.landmark} accessible={false} />
                  <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>{title}</Text>
                    <Text style={styles.cardStatus}>{isSelected ? '● Selected' : '○ Select account'}</Text>
                  </View>
                  <Image source={chevron} style={styles.chevron} accessible={false} />
                </Pressable>
              );
            })}
          </View>

          {selected && phase === 'ready' ? (
            <Button label="Confirm account" onPress={onConfirm} style={formButtonStyle} />
          ) : (
            // Disabled ("None" / "Saving" in Figma): flat grey, no press feedback.
            <View
              accessible
              accessibilityRole="button"
              accessibilityLabel="Confirm account"
              accessibilityHint={phase === 'saving' ? undefined : 'Choose an account first'}
              accessibilityState={{ disabled: true, busy: phase === 'saving' }}
              style={styles.disabledButton}
            >
              {phase === 'saving' ? (
                <ActivityIndicator color={colors.textSecondary} accessibilityLabel="Confirming account" />
              ) : (
                <Text style={styles.disabledLabel}>Confirm account</Text>
              )}
            </View>
          )}
        </>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { rowGap: BLOCK_GAP },
  heading: { ...typography.heading27, color: colors.bgBrand },
  subtitle: { ...typography.body15, color: colors.textSecondary },
  list: { rowGap: BLOCK_GAP },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.xxs * 2,
    padding: spacing.md,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  landmark: { width: sizes.iconMd, height: sizes.iconMd },
  cardText: { flex: 1, rowGap: scale(4) },
  cardTitle: { ...typography.cardTitle, color: colors.bgBrand },
  cardStatus: { ...typography.caption, color: colors.textSecondary },
  chevron: { width: sizes.chevronSm, height: sizes.chevronSm },
  loading: { ...typography.cardTitle, fontFamily: typography.body15.fontFamily, color: colors.textSecondary },
  error: { ...typography.rowStrong, color: colors.statusDanger },
  disabledButton: {
    ...formButtonStyle,
    backgroundColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledLabel: { ...typography.bookingCta, color: colors.textSecondary, textAlign: 'center' },
});
