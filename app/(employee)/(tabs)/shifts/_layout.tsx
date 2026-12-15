import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';
import { ShiftsProvider } from '@/hooks/useShifts';

/** Shifts tab: list → details → confirmed, inside the tab bar and sharing one shifts list. */
export default function ShiftsLayout() {
  return (
    <ShiftsProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgApp } }} />
    </ShiftsProvider>
  );
}
