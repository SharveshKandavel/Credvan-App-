import { StyleSheet, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { Image } from 'expo-image';

import { useHardwareBackTo } from '@/hooks/useHardwareBackTo';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { colors, designSafeArea, scale, sizes, spacing, typography } from '@/constants/theme';

const illustration = require('@/assets/images/illustration-password-updated.png');

// Figma "Password reset — Success" (247:57)
const ILLUSTRATION_TOP = scale(76);
const ILLUSTRATION_TO_TITLE = scale(30);
const TITLE_TO_SUBTITLE = scale(16);
const SUBTITLE_TO_CTA = scale(50);

export default function ResetSuccessScreen() {
  useHardwareBackTo('/sign-in');
  return (
    <Screen scroll>
      {/* Finished flow: swipe-back would land on a stale "Forgot password" form. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Image
        source={illustration}
        style={styles.illustration}
        contentFit="contain"
        accessible={false}
        accessibilityIgnoresInvertColors
      />
      <Text style={styles.title} accessibilityRole="header">
        Password updated
      </Text>
      <Text style={styles.subtitle}>Your password has been reset. Sign in with your new password.</Text>
      <Button
        label="Back to sign in"
        onPress={() => router.dismissTo('/sign-in')}
        style={styles.cta}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: {
    ...sizes.onboardingIllustration,
    alignSelf: 'center',
    marginTop: ILLUSTRATION_TOP - designSafeArea.top,
  },
  title: {
    ...typography.display,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: ILLUSTRATION_TO_TITLE,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: TITLE_TO_SUBTITLE,
    paddingHorizontal: spacing.xs,
  },
  cta: { marginTop: SUBTITLE_TO_CTA },
});
