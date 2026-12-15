import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { DocRow } from '@/components/settings/DocRow';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { sizes, spacing } from '@/constants/theme';
import { TERMS_DOCS } from '@/lib/legal';

// Figma "Terms of Service" (612:458)
export default function TermsOfServiceScreen() {
  return (
    <TabScreen>
      <GlyphHeader title="Terms of Service" titleSize="sm" gap={spacing.xl} />
      <View style={styles.list}>
        {TERMS_DOCS.map((doc) => (
          <DocRow
            key={doc.slug}
            label={doc.title}
            height={sizes.docRowMd}
            onPress={() => router.push({ pathname: '/settings/documents/legal/[slug]', params: { slug: doc.slug } })}
          />
        ))}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({ list: { rowGap: spacing.xs } });
