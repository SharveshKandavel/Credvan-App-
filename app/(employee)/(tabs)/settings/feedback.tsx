import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { borders, colors, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import { FEEDBACK_MAX_LENGTH, FeedbackFailure, submitFeedback } from '@/lib/feedback';

// Figma "Share feedback" (612:535)
const BODY_GAP = spacing.md;
const FIELD_PAD_X = spacing.md;
const FIELD_PAD_Y = scale(14);

export default function ShareFeedbackScreen() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const canSend = message.trim().length > 0 && !busy;

  const onSend = async () => {
    if (!canSend) return;
    setBusy(true);
    setError(undefined);
    try {
      await submitFeedback(message);
      router.replace('/settings/feedback-sent');
    } catch (e) {
      setError(e instanceof FeedbackFailure ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <TabScreen contentStyle={styles.content}>
      <GlyphHeader title="Share feedback" gap={spacing.xs} />

      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          Great to hear from you
        </Text>

        <View style={styles.field}>
          <TextInput
            accessibilityLabel="Feedback message"
            value={message}
            returnKeyType="default"
            onChangeText={(text) => {
              setMessage(text);
              setError(undefined);
            }}
            placeholder="Message"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={FEEDBACK_MAX_LENGTH}
            textAlignVertical="top"
            style={styles.input}
          />
          <View style={styles.counterRow}>
            <Text
              style={styles.counter}
              accessibilityLabel={`${message.length} of ${FEEDBACK_MAX_LENGTH} characters`}
              accessibilityLiveRegion="none"
            >{`${message.length}/${FEEDBACK_MAX_LENGTH}`}</Text>
          </View>
        </View>

        <Text style={styles.disclaimer}>For help with your account or a transfer, please contact support.</Text>

        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {error}
          </Text>
        ) : null}

        <Button
          label="Send feedback"
          accessibilityHint={message.trim() === '' ? 'Write a message first' : undefined}
          onPress={onSend}
          loading={busy}
          disabled={message.trim() === ''}
          style={styles.button}
        />
        <Button
          variant="secondary"
          label="Contact support"
          onPress={() => router.push('/contact-support')}
          style={styles.button}
        />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0 },
  body: { paddingHorizontal: spacing.gutter, rowGap: BODY_GAP },
  title: { ...typography.feedbackTitle, color: colors.bgBrand },
  field: {
    overflow: 'hidden',
    borderRadius: radii.row,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  input: {
    ...typography.link,
    minHeight: sizes.textarea,
    paddingHorizontal: FIELD_PAD_X,
    paddingVertical: FIELD_PAD_Y,
    color: colors.bgBrand,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: FIELD_PAD_X,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  counter: { ...typography.labelSmall, color: colors.bgBrand },
  disclaimer: {
    ...typography.link,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs * 2,
    color: colors.bgBrand,
  },
  error: { ...typography.caption, color: colors.textError },
  // Figma "Button/Primary" and "Button/Secondary" here: 56 high, 16pt radius.
  button: { borderRadius: radii.docRow },
});
