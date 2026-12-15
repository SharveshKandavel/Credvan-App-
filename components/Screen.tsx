import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/constants/theme';

type ScreenProps = {
  children: ReactNode;
  /** Wrap content in a ScrollView (forms / long copy) — content still fills the screen. */
  scroll?: boolean;
  /** Lift content above the keyboard (screens with text inputs). */
  avoidKeyboard?: boolean;
  /** Horizontal gutter; disable for edge-to-edge children such as a pager. */
  gutter?: boolean;
  backgroundColor?: string;
  statusBarStyle?: 'light' | 'dark';
  contentStyle?: StyleProp<ViewStyle>;
};

/** Safe-area aware page shell shared by every full-screen route. */
export function Screen({
  children,
  scroll = false,
  avoidKeyboard = false,
  gutter = true,
  backgroundColor = colors.bgSurface,
  statusBarStyle = 'dark',
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: insets.top,
    paddingBottom: insets.bottom,
    paddingHorizontal: gutter ? spacing.gutter : 0,
  };

  const body = scroll ? (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.grow, padding, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.fill, padding, contentStyle]}>{children}</View>
  );

  return (
    <View style={[styles.fill, { backgroundColor }]}>
      <StatusBar style={statusBarStyle} />
      {avoidKeyboard ? (
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
});
