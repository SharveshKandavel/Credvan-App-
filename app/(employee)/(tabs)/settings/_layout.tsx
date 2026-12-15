import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

/** Settings tab: the menu plus Document center, security, feedback and help screens. */
export default function SettingsLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgSurface } }} />;
}
