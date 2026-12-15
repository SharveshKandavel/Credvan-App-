import { StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { TextLink } from '@/components/TextLink';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { useHardwareBackTo } from '@/hooks/useHardwareBackTo';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

const check = require('@/assets/icons/settings/check-white.svg');

// Figma "Feedback sent" (612:557)
const CONTENT_GAP = spacing.gutter;
const TEXT_GAP = spacing.md;

export default function FeedbackSentScreen() {
  useHardwareBackTo('/settings');
  return (
    <TabScreen contentStyle={styles.content}>
      {/* The feedback is sent; swiping back would reopen the form with the old message. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <GlyphHeader title="Feedback sent" titleSize="sm" onBack={() => router.dismissTo('/settings')} gap={spacing.md} />

      <View style={styles.center}>
        <View style={styles.circle}>
          <Image source={check} style={styles.check} accessible={false} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.heading} accessibilityRole="header">
            Thanks for your feedback
          </Text>
          <Text style={styles.body}>
            Your feedback has been sent to the Credvan team. Thank you for helping us improve your experience.
          </Text>
        </View>
        <Text style={styles.body}>Need help with your account or a transfer?</Text>
        <TextLink
          label="Contact support"
          onPress={() => router.push('/contact-support')}
          textStyle={styles.link}
          style={styles.supportLink}
        />
      </View>

      <View style={styles.spacer} />
      <Button label="Done" onPress={() => router.dismissTo('/settings')} style={styles.done} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { rowGap: 0 },
  center: { alignItems: 'center', rowGap: CONTENT_GAP },
  circle: {
    width: sizes.successCircle,
    height: sizes.successCircle,
    borderRadius: radii.full,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { width: sizes.successCheck, height: sizes.successCheck },
  copy: { rowGap: TEXT_GAP, alignSelf: 'stretch' },
  heading: { ...typography.heading, color: colors.bgBrand, textAlign: 'center' },
  body: { ...typography.link, color: colors.bgBrand, textAlign: 'center' },
  link: { ...typography.linkStrong, color: colors.bgBrand, textDecorationLine: 'underline' },
  supportLink: { alignSelf: 'center', marginTop: -spacing.xs },
  spacer: { flexGrow: 1, minHeight: spacing.gutter },
  done: { borderRadius: radii.docRow },
});
