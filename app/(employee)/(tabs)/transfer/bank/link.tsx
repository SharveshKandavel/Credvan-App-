import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image, type ImageSource } from 'expo-image';

import { Button } from '@/components/Button';
import { BackHeader } from '@/components/transfer/BackHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { colors, radii, scale, sizes, spacing, typography } from '@/constants/theme';

const landmark = require('@/assets/icons/transfer/landmark-sm.svg');
const lock = require('@/assets/icons/transfer/lock-keyhole.svg');
const swap = require('@/assets/icons/transfer/arrow-left-right-sm.svg');
const check = require('@/assets/icons/transfer/check.svg');

// Figma "Bank account — Change" (533:169)
const BLOCK_GAP = spacing.xxs * 2; // 12
const FAQ_GAP = spacing.md;
const FAQ_PAD_BOTTOM = spacing.xs;
const GUIDANCE_PAD = spacing.md;
const GUIDANCE_GAP = spacing.sm;

const FAQS: readonly { icon: ImageSource; title: string; body: string }[] = [
  {
    icon: landmark,
    title: 'Why do I need to link a bank?',
    body: 'Choose the account where you’d like Credvan to send your cash-outs.',
  },
  {
    icon: lock,
    title: 'What permissions will I grant?',
    body: 'When you connect, you’ll review the permissions requested. See our Privacy Policy for details on how your data is used.',
  },
  {
    icon: swap,
    title: 'Can I change it later?',
    body: 'Yes. You can update your linked account at any time from your profile settings.',
  },
];

const REQUIREMENTS = [
  'A personal checking account in your name',
  'An account at a bank or credit union you can log in to',
  'Active and able to receive direct deposits',
] as const;

export default function BankAccountExplainerScreen() {
  return (
    <TabScreen contentStyle={styles.content}>
      <BackHeader title="Add or change your bank account" size="md" gap={BLOCK_GAP} />

      <Text style={styles.intro}>
        To receive cash-outs, link a personal checking account in your name. Here’s what to know before
        you connect.
      </Text>

      {FAQS.map((faq) => (
        <View key={faq.title} style={styles.faq}>
          <View style={styles.iconWrap}>
            <Image source={faq.icon} style={styles.icon} accessible={false} />
          </View>
          <View style={styles.faqText}>
            <Text style={styles.faqTitle}>{faq.title}</Text>
            <Text style={styles.faqBody}>{faq.body}</Text>
          </View>
        </View>
      ))}

      <View style={styles.guidance}>
        <Text style={styles.guidanceTitle}>Link the account where you want to receive cash-outs:</Text>
        {REQUIREMENTS.map((text) => (
          <View key={text} style={styles.requirement}>
            <Image source={check} style={styles.check} accessible={false} />
            <Text style={styles.requirementText}>{text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.spacer} />
      <Button
        label="Continue"
        onPress={() => router.push('/transfer/bank/search')}
        style={styles.cta}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { rowGap: BLOCK_GAP },
  intro: { ...typography.link, color: colors.textSecondary },
  faq: { flexDirection: 'row', alignItems: 'flex-start', columnGap: FAQ_GAP, paddingBottom: FAQ_PAD_BOTTOM },
  iconWrap: {
    width: sizes.iconWrap,
    height: sizes.iconWrap,
    borderRadius: radii.full,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: sizes.iconSm, height: sizes.iconSm },
  faqText: { flex: 1, rowGap: scale(4) },
  faqTitle: { ...typography.faqTitle, color: colors.bgBrand },
  faqBody: { ...typography.bodySm, color: colors.textSecondary },
  guidance: {
    padding: GUIDANCE_PAD,
    rowGap: GUIDANCE_GAP,
    borderRadius: radii.cardMd,
    backgroundColor: colors.bgAccentSubtle,
  },
  guidanceTitle: { ...typography.faqTitle, color: colors.bgBrand },
  requirement: { flexDirection: 'row', alignItems: 'flex-start', columnGap: GUIDANCE_GAP },
  check: { width: sizes.chevronSm, height: sizes.chevronSm, marginTop: scale(2) },
  requirementText: { ...typography.bodySm, color: colors.textSecondary, flex: 1 },
  spacer: { flexGrow: 1, minHeight: BLOCK_GAP },
  // Figma "Button/Primary": 56 high with the 16pt rectangle radius.
  cta: { borderRadius: radii.button },
});
