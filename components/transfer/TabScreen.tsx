import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/constants/theme';

type TabScreenProps = {
  children: ReactNode;
  backgroundColor?: string;
  contentStyle?: StyleProp<ViewStyle>;
  /** Adds pull-to-refresh when given. */
  onRefresh?: () => void;
  refreshing?: boolean;
};

/**
 * Page shell for screens that live inside the tab bar: top safe-area padding only (the tab bar
 * already handles the bottom inset), 24pt gutters, scrolls when the content is taller.
 */
export function TabScreen({
  children,
  backgroundColor = colors.bgSurface,
  contentStyle,
  onRefresh,
  refreshing = false,
}: TabScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor }]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.bgBrand} />
            ) : undefined
          }
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top, paddingBottom: spacing.gutter },
            contentStyle,
          ]}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: spacing.gutter },
});
