import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

/** Transfer tab: overview plus the bank-account and debit-card screens, inside the tab bar. */
export default function TransferLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgSurface } }} />;
}
