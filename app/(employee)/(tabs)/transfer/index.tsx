import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LinkRow } from '@/components/transfer/LinkRow';
import { borders, colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';

const arrowRight = require('@/assets/icons/transfer/arrow-right.svg');
const landmark = require('@/assets/icons/transfer/landmark.svg');
const creditCard = require('@/assets/icons/transfer/credit-card.svg');

// Figma "Transfer — Overview" (533:168)
const TITLE_TOP = Math.max(scale(62) - designSafeArea.top, spacing.sm);
const TITLE_TO_CONTENT = scale(30); // title ends 94, content starts 124
const SECTION_GAP = spacing.xl;

export default function TransferOverviewScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + TITLE_TOP }]}
      >
        <Text style={styles.title} accessibilityRole="header">
          Transfer
        </Text>

        <View style={styles.sections}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Cash out
          </Text>
          <LinkRow
            icon={arrowRight}
            title="Cash out your earnings"
            description="Send available earnings to your linked bank account or eligible debit card."
            onPress={() => router.push('/cash-out')}
          />

          <View style={styles.divider} />

          <Text style={styles.sectionTitle} accessibilityRole="header">
            Linked accounts
          </Text>
          <LinkRow
            icon={landmark}
            title="Manage bank account"
            description="View or update your linked bank account."
            onPress={() => router.push('/transfer/bank')}
          />
          <LinkRow
            icon={creditCard}
            title="Manage debit cards"
            description="Add or manage cards for cash-outs."
            onPress={() => router.push('/transfer/cards')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgSurface },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.gutter, paddingBottom: spacing.gutter },
  title: { ...typography.pageTitle23, color: colors.bgBrand },
  sections: { marginTop: TITLE_TO_CONTENT, rowGap: SECTION_GAP },
  sectionTitle: { ...typography.sectionMd, color: colors.bgBrand },
  divider: { height: borders.thin, backgroundColor: colors.borderDefault },
});
