import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import {
  colors,
  designSafeArea,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';

const illustration = require('@/assets/images/illustration-employer-not-found.png');

// Figma "Account setup — Employer not found" (209:74)
const ILLUSTRATION_TOP = scale(86);
const TITLE_GAP = scale(16);
const SUBTITLE_TO_CARD = scale(38);
const CARD_PAD_V = scale(10);
const CARD_PAD_H = scale(20);
const BUTTON_GAP = scale(12);
const ACTIONS_BOTTOM_GAP = scale(74); // 874 − 800

export default function EmployerNotFoundScreen() {
  return (
    <Screen scroll>
      <Image
        source={illustration}
        style={styles.illustration}
        contentFit="contain"
        accessible={false}
        accessibilityIgnoresInvertColors
      />
      <Text style={styles.title} accessibilityRole="header">
        {"We couldn't match you to an employer"}
      </Text>
      <Text style={styles.subtitle}>
        Your contact information is verified, but we couldn’t match your details to an employee
        record from a participating employer.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardText}>
          Check that your details match your employer’s payroll records. You can also contact your
          employer to confirm whether they offer Credvan.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button label="Review my details" onPress={() => router.push('/account-setup/review')} />
        <Button
          variant="brandOutline"
          label="Contact support"
          onPress={() => router.push('/contact-support')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: {
    ...sizes.setupIllustration,
    marginTop: ILLUSTRATION_TOP - designSafeArea.top,
    borderRadius: radii.illustration,
  },
  title: {
    ...typography.display,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: TITLE_GAP,
  },
  subtitle: {
    ...typography.bodyLg,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: TITLE_GAP,
  },
  card: {
    marginTop: SUBTITLE_TO_CARD,
    minHeight: sizes.employerCard,
    paddingVertical: CARD_PAD_V,
    paddingHorizontal: CARD_PAD_H,
    borderRadius: radii.card,
    backgroundColor: colors.bgApp,
  },
  cardText: { ...typography.bodySmRelaxed, color: colors.textPrimary },
  actions: {
    marginTop: 'auto',
    paddingTop: spacing.gutter,
    marginBottom: ACTIONS_BOTTOM_GAP - designSafeArea.bottom,
    rowGap: BUTTON_GAP,
  },
});
