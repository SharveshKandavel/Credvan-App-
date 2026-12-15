import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { BackButton } from '@/components/BackButton';
import { Screen } from '@/components/Screen';
import { LinkRow } from '@/components/transfer/LinkRow';
import { colors, scale, spacing, typography } from '@/constants/theme';
import { useSession } from '@/hooks/useSession';
import { SUPPORT_EMAIL } from '@/lib/constants';

const chatIcon = require('@/assets/icons/settings/message-square.svg');
const mailIcon = require('@/assets/icons/mail-brand.svg');

/** Opens the mail app; devices without one get the address to copy instead of a silent failure. */
async function openSupportEmail() {
  try {
    await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Credvan%20support`);
  } catch {
    Alert.alert('No email app found', `Email us at ${SUPPORT_EMAIL} from any mail app.`);
  }
}

/**
 * Where "Contact support" links land. Figma has no frame for it, so it reuses the app's list-row
 * pattern. Chat needs an account (the chat lives inside the signed-in app); email shows only once
 * a support address is configured, so no contact detail is ever invented.
 */
export default function ContactSupportScreen() {
  const { session } = useSession();
  const hasEmail = SUPPORT_EMAIL !== '';
  const hasChat = Boolean(session);

  return (
    <Screen scroll>
      <BackButton />
      <Text style={styles.title} accessibilityRole="header">
        Contact support
      </Text>
      <Text style={styles.subtitle}>How would you like to reach us?</Text>

      <View style={styles.list}>
        {hasChat ? (
          <LinkRow
            icon={chatIcon}
            title="Chat with Credvan Support"
            description="Message our team from the app."
            onPress={() => router.push('/support-chat')}
          />
        ) : null}
        {hasEmail ? (
          <LinkRow
            icon={mailIcon}
            title="Email support"
            description={SUPPORT_EMAIL}
            onPress={openSupportEmail}
          />
        ) : null}
        {!hasChat && !hasEmail ? (
          <Text style={styles.note}>
            Support contact details aren’t available yet. Check back soon, or sign in to chat with us.
          </Text>
        ) : null}
      </View>

      <Text style={styles.warning}>
        Never share your password, verification codes, or full bank or card numbers with anyone.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.textPrimary, marginTop: scale(20) },
  subtitle: { ...typography.link, color: colors.textSecondary, marginTop: scale(12) },
  list: { marginTop: spacing.gutter, rowGap: spacing.xxs * 2 },
  note: { ...typography.link, color: colors.textSecondary },
  warning: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.gutter },
});
