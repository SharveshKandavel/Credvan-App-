import { StyleSheet, Text } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { colors, spacing, typography } from '@/constants/theme';
import { findLegalDoc } from '@/lib/legal';

/**
 * Reader for a legal document. Figma has no frame for the text itself, and legal copy has to come
 * from counsel, so this shows a notice until the published documents are linked in.
 */
export default function LegalDocumentScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const doc = findLegalDoc(slug);
  if (!doc) return <Redirect href="/settings/documents/policies" />;

  return (
    <TabScreen contentStyle={styles.content}>
      <GlyphHeader title={doc.title} titleSize="sm" />
      <Text style={styles.body}>
        The full text of the {doc.title} will be published here before Credvan launches.
      </Text>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { rowGap: spacing.md },
  body: { ...typography.link, color: colors.textSecondary },
});
