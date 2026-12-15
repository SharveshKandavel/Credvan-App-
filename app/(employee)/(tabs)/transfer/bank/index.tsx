import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { BackHeader } from '@/components/transfer/BackHeader';
import { formButtonStyle } from '@/components/transfer/formButton';
import { TabScreen } from '@/components/transfer/TabScreen';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';
import { usePayoutAccount } from '@/hooks/usePayoutAccount';

const landmark = require('@/assets/icons/transfer/landmark-lg.svg');

// Figma "Bank account — Manage" states Connected / Empty (533:273)
const BLOCK_GAP = spacing.xl;
const CARD_GAP = spacing.xxs * 2;

export default function BankAccountManageScreen() {
  const { account, loading } = usePayoutAccount();

  return (
    <TabScreen>
      <BackHeader title="Bank account" />

      {loading ? (
        <ActivityIndicator color={colors.bgBrand} accessibilityLabel="Loading your bank account" style={styles.loading} />
      ) : account ? (
        <View style={styles.block}>
          <View style={styles.card} accessible accessibilityLabel={`${account.institutionName}, ${account.accountType} ending ${account.mask}, connected`}>
            <Image source={landmark} style={styles.landmark} accessible={false} />
            <Text style={styles.bank}>{account.institutionName}</Text>
            <Text style={styles.account}>{`${account.accountType} •••• ${account.mask}`}</Text>
            <Text style={styles.status}>Connected</Text>
          </View>
          <Text style={styles.body}>This account is available as a destination for your cash-outs.</Text>
          <Button
            label="Change bank account"
            onPress={() => router.push('/transfer/bank/link')}
            style={formButtonStyle}
          />
        </View>
      ) : (
        <View style={styles.block}>
          <Text style={styles.emptyTitle} accessibilityRole="header">
            No bank account linked
          </Text>
          <Text style={styles.body}>Connect a bank account to receive cash-outs.</Text>
          <Button
            label="Link bank account"
            onPress={() => router.push('/transfer/bank/link')}
            style={formButtonStyle}
          />
        </View>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  block: { rowGap: BLOCK_GAP },
  loading: { marginTop: spacing.gutter },
  card: {
    padding: spacing.xl,
    rowGap: CARD_GAP,
    borderRadius: radii.card,
    backgroundColor: colors.bgAccentSubtle,
  },
  landmark: { width: sizes.bankIconLg, height: sizes.bankIconLg },
  bank: { ...typography.accessLine, color: colors.bgBrand },
  account: { ...typography.cardTitle, color: colors.bgBrand },
  status: { ...typography.shiftMeta, fontFamily: typography.label.fontFamily, color: colors.bgBrand },
  body: { ...typography.body15, color: colors.textSecondary },
  emptyTitle: { ...typography.pageTitle23, color: colors.bgBrand },
});
