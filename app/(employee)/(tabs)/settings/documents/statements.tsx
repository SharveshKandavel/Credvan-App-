import { View } from 'react-native';
import { router } from 'expo-router';

import { DocRow } from '@/components/settings/DocRow';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { listStatements, statementLabel } from '@/lib/statements';

// Figma "Statements — Fintech" (612:390): rows are stacked edge to edge.
export default function StatementsScreen() {
  const statements = listStatements();
  return (
    <TabScreen>
      <GlyphHeader title="Statements" />
      <View>
        {statements.map((s) => (
          <DocRow
            key={s.id}
            label={statementLabel(s)}
            accessibilityHint="Opens this month's cash-out statement"
            onPress={() => router.push({ pathname: '/settings/documents/statement/[id]', params: { id: s.id } })}
          />
        ))}
      </View>
    </TabScreen>
  );
}
