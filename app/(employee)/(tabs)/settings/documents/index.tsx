import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { DocRow } from '@/components/settings/DocRow';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { spacing } from '@/constants/theme';

// Figma "Document center" (612:378)
export default function DocumentCenterScreen() {
  return (
    <TabScreen>
      <GlyphHeader title="Document center" />
      <View style={styles.list}>
        <DocRow label="Statements" onPress={() => router.push('/settings/documents/statements')} />
        <DocRow label="Policies & terms" onPress={() => router.push('/settings/documents/policies')} />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({ list: { rowGap: spacing.xxs * 2 } });
