import { StyleSheet, Text, View } from 'react-native';
import { Redirect, router, Stack } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { BackHeader } from '@/components/transfer/BackHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { colors, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import { useHardwareBackTo } from '@/hooks/useHardwareBackTo';
import { useLinkedBank } from '@/lib/linkedBank';

const circleCheck = require('@/assets/icons/transfer/circle-check.svg');
const landmark = require('@/assets/icons/transfer/landmark-sm.svg');

// Figma "Bank account — Linked" (533:174)
const BLOCK_GAP = spacing.xl;
const COPY_GAP = spacing.xs;
const SUMMARY_PAD = spacing.xl;
const SUMMARY_GAP = spacing.xxs * 2;
const DONE_BOTTOM = scale(74) - spacing.gutter;

export default function BankLinkedScreen() {
  const bank = useLinkedBank();
  useHardwareBackTo('/transfer/bank');

  // Opened without having linked anything (deep link / reload): go back to the start.
  if (!bank) return <Redirect href="/transfer/bank" />;

  const account = `${bank.accountType} •••• ${bank.mask}`;

  return (
    <TabScreen contentStyle={styles.content}>
      {/* Linking is finished; swiping back would reopen the account picker. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <BackHeader title="Bank account" onBack={() => router.dismissTo('/transfer/bank')} />

      <View style={styles.confirmation}>
        <View style={styles.badge}>
          <Image source={circleCheck} style={styles.check} accessible={false} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.heading} accessibilityRole="header">
            Your bank account is linked
          </Text>
          <Text style={styles.lead}>{`${bank.institutionName} ${account} is ready for cash-outs.`}</Text>
        </View>

        <View style={styles.summary}>
          <View style={styles.typeRow}>
            <View style={styles.iconWrap}>
              <Image source={landmark} style={styles.icon} accessible={false} />
            </View>
            <View style={styles.typeCopy}>
              <Text style={styles.small}>Account type</Text>
              <Text style={styles.typeValue}>{bank.accountType}</Text>
            </View>
          </View>
          <View style={styles.details}>
            <Text style={styles.small}>Linked account</Text>
            <Text style={styles.accountValue}>{account}</Text>
            <Text style={styles.ready}>is ready for cash-outs.</Text>
          </View>
        </View>
      </View>

      <View style={styles.spacer} />
      <Button label="Done" onPress={() => router.dismissTo('/transfer')} style={styles.done} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { rowGap: BLOCK_GAP },
  confirmation: { alignItems: 'center', rowGap: BLOCK_GAP },
  badge: {
    width: sizes.successBadge,
    height: sizes.successBadge,
    borderRadius: sizes.successBadge / 2,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { width: sizes.iconXlLg, height: sizes.iconXlLg },
  copy: { alignSelf: 'stretch', rowGap: COPY_GAP },
  heading: { ...typography.heading, color: colors.bgBrand, textAlign: 'center' },
  lead: { ...typography.link, color: colors.bgBrand, textAlign: 'center' },
  summary: {
    alignSelf: 'stretch',
    padding: SUMMARY_PAD,
    rowGap: SUMMARY_GAP,
    borderRadius: radii.card,
    backgroundColor: colors.bgSurface,
  },
  typeRow: { flexDirection: 'row', alignItems: 'center', columnGap: SUMMARY_GAP },
  iconWrap: {
    width: sizes.iconWrap,
    height: sizes.iconWrap,
    borderRadius: radii.full,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: sizes.iconSm, height: sizes.iconSm },
  typeCopy: { flex: 1, rowGap: 2 },
  small: { ...typography.captionRelaxed, color: colors.bgBrand },
  typeValue: { ...typography.cardTitle, color: colors.bgBrand },
  details: { rowGap: scale(4) },
  accountValue: { ...typography.sectionMd, color: colors.bgBrand },
  ready: { ...typography.body15, color: colors.bgBrand },
  spacer: { flexGrow: 1 },
  done: { borderRadius: radii.card, marginBottom: Math.max(DONE_BOTTOM, 0) },
});
