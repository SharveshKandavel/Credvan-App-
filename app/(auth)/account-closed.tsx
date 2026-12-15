import { StyleSheet, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { Image } from 'expo-image';

import { useHardwareBackTo } from '@/hooks/useHardwareBackTo';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';

const illustration = require('@/assets/images/illustration-account-closed.png');

// Figma "Account closed" (361:234)
const ILLUSTRATION_TOP = scale(86);
const ILLUSTRATION_SIZE = { width: scale(200), height: scale(164) };
const ILLUSTRATION_TO_HEADING = scale(8);
const HEADING_TO_SUBTITLE = scale(18);
const SUBTITLE_TO_BUTTON = scale(88);
const BUTTON_TO_LINK = spacing.md;

export default function AccountClosedScreen() {
  useHardwareBackTo('/welcome');
  return (
    <Screen scroll>
      {/* The account is gone; there is nothing to go back to. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Image
        source={illustration}
        style={styles.illustration}
        contentFit="contain"
        accessible={false}
        accessibilityIgnoresInvertColors
      />
      <Text style={styles.heading} accessibilityRole="header">
        Your account is closed
      </Text>
      <Text style={styles.subtitle}>{'We\'re sorry to see you go. Thank you for using Credvan.'}</Text>

      <Button size="compact" label="Done" onPress={() => router.replace('/welcome')} style={styles.done} />
      <TextLink
        label="Contact support"
        onPress={() => router.push('/contact-support')}
        textStyle={typography.labelRelaxed}
        style={styles.support}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: {
    ...ILLUSTRATION_SIZE,
    alignSelf: 'center',
    marginTop: Math.max(ILLUSTRATION_TOP - designSafeArea.top, spacing.md),
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: ILLUSTRATION_TO_HEADING,
  },
  subtitle: {
    ...typography.link,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: HEADING_TO_SUBTITLE,
  },
  done: { marginTop: SUBTITLE_TO_BUTTON },
  support: { marginTop: BUTTON_TO_LINK, alignSelf: 'center' },
});
