import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import {
  borders,
  colors,
  designSafeArea,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';

const illustration = require('@/assets/images/illustration-employer-connected.png');
const buildingIcon = require('@/assets/icons/business-building.svg');

// Figma "Account setup — Employer connected" (209:62)
const ILLUSTRATION_TOP = scale(102);
const ILLUSTRATION_LEFT = scale(10); // Figma places this frame at x=10, not the 24pt gutter
const ILLUSTRATION_TO_TITLE = scale(-5); // title (287) overlaps the illustration bottom (292)
const TITLE_TO_SUBTITLE = scale(41);
const SUBTITLE_TO_CARD = scale(87);
const CARD_PAD_TOP = scale(19);
const CARD_PAD_LEFT = scale(20);
const NAME_TOP = scale(26);
const NAME_TO_STATUS = scale(4);
const CTA_BOTTOM_GAP = scale(60);

export default function EmployerConnectedScreen() {
  const { employerName } = useLocalSearchParams<{ employerName?: string }>();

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
        You’re connected
      </Text>
      <Text style={styles.subtitle}>
        Your account is set up and linked to your employer. Welcome to Credvan.
      </Text>

      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Image source={buildingIcon} style={styles.icon} accessible={false} />
        </View>
        <View style={styles.cardText}>
          <Text style={styles.employer} numberOfLines={2}>
            {employerName ?? ''}
          </Text>
          <Text style={styles.status}>Connected</Text>
        </View>
      </View>

      <Button label="Continue" onPress={() => router.replace('/home')} style={styles.cta} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: {
    ...sizes.setupIllustration,
    marginTop: ILLUSTRATION_TOP - designSafeArea.top,
    marginLeft: ILLUSTRATION_LEFT - spacing.gutter,
    borderRadius: radii.illustration,
  },
  title: {
    ...typography.display,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: ILLUSTRATION_TO_TITLE,
  },
  subtitle: {
    ...typography.bodyLg,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: TITLE_TO_SUBTITLE,
  },
  card: {
    marginTop: SUBTITLE_TO_CARD,
    minHeight: sizes.employerCard,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: CARD_PAD_TOP,
    paddingBottom: CARD_PAD_TOP,
    paddingLeft: CARD_PAD_LEFT,
    borderRadius: radii.card,
    backgroundColor: colors.bgApp,
  },
  iconContainer: {
    width: sizes.iconContainer,
    height: sizes.iconContainer,
    borderRadius: radii.field,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgApp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: sizes.iconLarge, height: sizes.iconLarge },
  cardText: {
    flex: 1,
    marginLeft: spacing.lg,
    marginTop: NAME_TOP - CARD_PAD_TOP,
    paddingRight: CARD_PAD_LEFT,
    rowGap: NAME_TO_STATUS,
  },
  employer: { ...typography.cardTitle, color: colors.textPrimary },
  status: { ...typography.bodySmStrong, color: colors.textSuccess },
  cta: { marginTop: 'auto', marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom },
});
