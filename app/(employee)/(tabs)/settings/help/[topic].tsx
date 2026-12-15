import { StyleSheet, Text } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { findHelpTopic } from '@/lib/help';

/**
 * A Help center category. Figma has no frame for the articles themselves, so this lists none yet
 * and points people to chat support instead of leaving a dead end.
 */
export default function HelpTopicScreen() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  const found = findHelpTopic(topic);
  if (!found) return <Redirect href="/settings/help" />;

  return (
    <TabScreen contentStyle={styles.content}>
      <GlyphHeader title={found.title} titleSize="sm" />
      <Text style={styles.body}>
        Help articles for {found.title.toLowerCase()} will appear here. In the meantime, our support team can help.
      </Text>
      <Button label="Chat with support" onPress={() => router.push('/support-chat')} style={styles.button} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { rowGap: spacing.md },
  body: { ...typography.link, color: colors.textSecondary },
  button: { borderRadius: radii.docRow },
});
