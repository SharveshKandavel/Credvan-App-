import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { MethodCard } from '@/components/MethodCard';
import { Screen } from '@/components/Screen';
import { VerifyHeading } from '@/components/VerifyHeading';
import { colors, designSafeArea, scale, spacing, typography } from '@/constants/theme';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { maskEmail, maskPhone, type VerificationMethod } from '@/lib/onboarding';

const mailIcon = require('@/assets/icons/mail.svg');
const messageIcon = require('@/assets/icons/message-square.svg');

// Figma "Verification — Choose method" (209:17)
const SUBTITLE_TO_CARDS = scale(36);
const CTA_BOTTOM_GAP = scale(60); // 874 − 814

export default function ChooseMethodScreen() {
  const { details, method, setMethod } = useSignupDraft();
  const [selected, setSelected] = useState<VerificationMethod>(method);
  const [error, setError] = useState<string>();

  const onSend = () => {
    // Signing up already emailed the code. Text-message verification needs an SMS provider
    // (Twilio etc.) configured in Supabase Auth, which isn't set up yet.
    if (selected === 'phone') {
      setError('Text messages aren’t available yet. Choose email to get your code.');
      return;
    }
    setError(undefined);
    setMethod(selected);
    router.push('/verify/code');
  };

  return (
    <Screen>
      <BackButton />
      <VerifyHeading
        title="Verify your account"
        subtitle="Choose where you’d like to receive your verification code."
      />

      <View style={styles.cards} accessibilityRole="radiogroup">
        <MethodCard
          icon={mailIcon}
          title="Email"
          detail={maskEmail(details.email)}
          selected={selected === 'email'}
          onPress={() => setSelected('email')}
        />
        <MethodCard
          icon={messageIcon}
          title="Text message"
          detail={maskPhone(details.phone)}
          selected={selected === 'phone'}
          onPress={() => setSelected('phone')}
        />
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      <Button
        label="Send code"
        accessibilityHint="Sends a 6-digit code using the method you chose"
        onPress={onSend}
        style={styles.cta}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cards: { marginTop: SUBTITLE_TO_CARDS, rowGap: spacing.md },
  error: { ...typography.caption, color: colors.textError, marginTop: spacing.sm },
  cta: { marginTop: 'auto', marginBottom: CTA_BOTTOM_GAP - designSafeArea.bottom },
});
