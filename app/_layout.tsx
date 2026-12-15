import { useEffect, useState } from 'react';
import { Text, TextInput } from 'react-native';
import { Stack } from 'expo-router';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';

import { LoadingScreen } from '@/components/LoadingScreen';
import { colors, maxFontScale, motion } from '@/constants/theme';

// One cap for the whole app: Figma's fixed-size frames stay intact at the largest OS text sizes.
// CAUTION: React 19 ignores `defaultProps` on function components, and RN 0.86's Text/TextInput are
// plain functions, so this block is very likely a NO-OP (kept as a harmless fallback). The caps that
// really apply are the explicit `maxFontSizeMultiplier` props on buttons, headers, tabs and titles.
// Verify on a device at the largest OS text size; if body text is unbounded, add an `AppText`.
const textDefaults = Text as unknown as { defaultProps?: { maxFontSizeMultiplier?: number } };
const inputDefaults = TextInput as unknown as { defaultProps?: { maxFontSizeMultiplier?: number } };
textDefaults.defaultProps = { ...textDefaults.defaultProps, maxFontSizeMultiplier: maxFontScale };
inputDefaults.defaultProps = { ...inputDefaults.defaultProps, maxFontSizeMultiplier: maxFontScale };

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const [introShown, setIntroShown] = useState(false);

  // Keep ONB 00 up long enough for the logo slide to land and register as a brand moment.
  useEffect(() => {
    const timer = setTimeout(() => setIntroShown(true), motion.loadingMinDuration);
    return () => clearTimeout(timer);
  }, []);

  // ONB 00 covers app start-up. TODO: also wait on the session/role gate once lib/supabase.ts exists.
  if ((!fontsLoaded && !fontError) || !introShown) return <LoadingScreen />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bgSurface },
      }}
    />
  );
}
