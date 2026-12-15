import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { DocRow } from '@/components/settings/DocRow';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { sizes, spacing } from '@/constants/theme';
import { PRIVACY_DOC } from '@/lib/legal';

// Figma "Policies & Terms" (670:219)
export default function PoliciesTermsScreen() {
  return (
    <TabScreen>
      <GlyphHeader title="Policies & Terms" titleSize="sm" gap={spacing.xl} />
      <View style={styles.list}>
        <DocRow
          label="Terms of Service"
          height={sizes.docRowSm}
          onPress={() => router.push('/settings/documents/terms')}
        />
        <DocRow
          label={PRIVACY_DOC.title}
          height={sizes.docRowSm}
          onPress={() => router.push({ pathname: '/settings/documents/legal/[slug]', params: { slug: PRIVACY_DOC.slug } })}
        />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({ list: { rowGap: spacing.xs } });
