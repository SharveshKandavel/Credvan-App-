import { memo, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Image, type ImageSource } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { borders, colors, fontScaleCap, pressedOpacity, scale, sizes, spacing, typography } from '@/constants/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_ICONS: Record<string, { label: string; icon: ImageSource }> = {
  home: { label: 'Home', icon: require('@/assets/icons/nav/home.svg') },
  shifts: { label: 'Shifts', icon: require('@/assets/icons/nav/calendar.svg') },
  transfer: { label: 'Transfer', icon: require('@/assets/icons/nav/arrow-left-right.svg') },
  activity: { label: 'Activity', icon: require('@/assets/icons/nav/history.svg') },
  settings: { label: 'Settings', icon: require('@/assets/icons/nav/menu.svg') },
};

// Figma "Navigation Bottom" (327:90): items start 23pt below the top border, 5pt icon→label gap.
const TOP_PAD = scale(23);
const ICON_LABEL_GAP = scale(5);
const SIDE_PAD = scale(14); // 20pt Figma inset minus the extra width of the 44pt touch areas
const MIN_BOTTOM = scale(22);

/** Bottom navigation from the Figma frames: five tabs, brand-colored bold label when active. */
export const TabBar = memo(function TabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, MIN_BOTTOM) }]}
    >
      {state.routes.map((route, index) => {
        const meta = TAB_ICONS[route.name];
        if (!meta) return null;
        const focused = state.index === index;
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={meta.label}
            accessibilityState={{ selected: focused }}
            hitSlop={{ top: spacing.xxs, bottom: spacing.xxs, left: spacing.xs, right: spacing.xs }}
            onPress={onPress}
            style={({ pressed }) => [styles.item, pressed && { opacity: pressedOpacity }]}
          >
            <Image
              source={meta.icon}
              tintColor={focused ? colors.bgBrand : colors.textSecondary}
              style={styles.icon}
              accessible={false}
            />
            <Text
              style={[
                focused ? typography.navLabelActive : typography.navLabel,
                { color: focused ? colors.bgBrand : colors.textSecondary },
              ]}
              numberOfLines={1}
              maxFontSizeMultiplier={fontScaleCap.chrome}
            >
              {meta.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: TOP_PAD,
    paddingHorizontal: SIDE_PAD,
    borderTopWidth: borders.thin,
    borderTopColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  item: {
    minWidth: sizes.touchTarget,
    minHeight: sizes.touchTarget,
    alignItems: 'center',
    rowGap: ICON_LABEL_GAP,
  },
  icon: { width: sizes.iconSm, height: sizes.iconSm },
});
