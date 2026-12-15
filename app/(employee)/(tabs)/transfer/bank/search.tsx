import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { BackHeader } from '@/components/transfer/BackHeader';
import { formButtonStyle } from '@/components/transfer/formButton';
import { TabScreen } from '@/components/transfer/TabScreen';
import { borders, colors, pressedOpacity, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import { usePressGuard } from '@/hooks/usePressGuard';
import { searchBanks, type Bank } from '@/lib/banks';

const landmark = require('@/assets/icons/transfer/landmark-search.svg');
const chevron = require('@/assets/icons/transfer/chevron-right-muted.svg');

type Status = 'loading' | 'results' | 'empty' | 'error';

// Figma "Transfer flow/Bank account — Search" states Results / Empty / Loading (533:392)
const BLOCK_GAP = spacing.xl;
const LABEL_GAP = spacing.xs;
const FIELD_PAD = scale(14);
const DEBOUNCE_MS = 350;

export default function BankSearchScreen() {
  const [query, setQuery] = useState('');
  const [banks, setBanks] = useState<Bank[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const latest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const run = (text: string) => {
    const id = ++latest.current;
    searchBanks(text)
      .then((found) => {
        if (id !== latest.current) return; // a newer search replaced this one
        setBanks(found);
        setStatus(found.length > 0 ? 'results' : 'empty');
      })
      .catch(() => {
        if (id === latest.current) setStatus('error');
      });
  };
  const openBank = useCallback(
    (bankId: string) => router.push({ pathname: '/transfer/bank/select-account', params: { bankId } }),
    [],
  );

  // Show the directory as soon as the screen opens.
  useEffect(() => {
    run('');
    return () => {
      latest.current += 1;
      clearTimeout(timer.current);
    };
  }, []);

  const onChangeText = (text: string) => {
    setQuery(text);
    setStatus('loading');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => run(text), DEBOUNCE_MS);
  };

  return (
    <TabScreen contentStyle={styles.content}>
      <BackHeader title="Link bank account" gap={scale(8)} />

      <View style={styles.search}>
        <Text style={styles.label}>Search for your bank</Text>
        <TextInput
          accessibilityLabel="Search for your bank"
          value={query}
          onChangeText={onChangeText}
          placeholder="Bank name"
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="words"
          autoCorrect={false}
          autoComplete="off"
          clearButtonMode="while-editing"
          returnKeyType="search"
          onSubmitEditing={() => {
            clearTimeout(timer.current);
            setStatus('loading');
            run(query);
          }}
          style={styles.field}
        />
      </View>

      {status === 'loading' ? (
        <Text style={styles.message} accessibilityLiveRegion="polite">
          Searching…
        </Text>
      ) : status === 'empty' ? (
        <Text style={styles.message} accessibilityLiveRegion="polite">
          We couldn’t find that bank. Check the spelling or try another name.
        </Text>
      ) : status === 'error' ? (
        <View style={styles.search}>
          <Text style={styles.message} accessibilityLiveRegion="polite" accessibilityRole="alert">
            We couldn’t search right now. Check your connection, then try again.
          </Text>
          <Button
            label="Try again"
            variant="brandOutline"
            onPress={() => {
              setStatus('loading');
              run(query);
            }}
            style={formButtonStyle}
          />
        </View>
      ) : (
        banks.map((bank) => <BankResult key={bank.id} bank={bank} onPress={openBank} />)
      )}
    </TabScreen>
  );
}

const BankResult = memo(function BankResult({ bank, onPress }: { bank: Bank; onPress: (id: string) => void }) {
  const press = usePressGuard(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${bank.name}. ${bank.note}`}
      onPress={() => press(bank.id)}
      style={({ pressed }) => [styles.result, pressed && { opacity: pressedOpacity }]}
    >
      <Image source={landmark} style={styles.landmark} accessible={false} />
      <View style={styles.resultText}>
        <Text style={styles.bankName}>{bank.name}</Text>
        <Text style={styles.bankNote}>{bank.note}</Text>
      </View>
      <Image source={chevron} style={styles.chevron} accessible={false} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  content: { rowGap: BLOCK_GAP },
  search: { rowGap: LABEL_GAP },
  label: { ...typography.captionMedium, color: colors.textPrimary },
  field: {
    ...typography.body15,
    minHeight: sizes.touchTarget + FIELD_PAD,
    padding: FIELD_PAD,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
  },
  message: { ...typography.sectionMd, color: colors.bgBrand },
  result: {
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
  resultText: { flex: 1, rowGap: scale(4) },
  bankName: { ...typography.cardTitle, color: colors.bgBrand },
  bankNote: { ...typography.caption, color: colors.textSecondary },
  chevron: { width: sizes.chevronSm, height: sizes.chevronSm },
});
