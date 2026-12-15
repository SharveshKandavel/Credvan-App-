import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontScaleCap, pressedOpacity, radii, sizes, spacing, touchSlop, typography } from '@/constants/theme';

type SegmentedTabsProps<T extends string> = {
  tabs: readonly { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
};

/** The two pill tabs under the Shifts header ("Available" / "My shifts"). */
export function SegmentedTabs<T extends string>({ tabs, value, onChange }: SegmentedTabsProps<T>) {
  return (
    <View accessibilityRole="tablist" style={styles.row}>
      {tabs.map((tab) => {
        const active = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            hitSlop={touchSlop(sizes.touchTarget, sizes.headerAction)}
            onPress={() => onChange(tab.key)}
            style={({ pressed }) => [
              styles.tab,
              { backgroundColor: active ? colors.bgBrand : colors.bgAccentSubtle },
              pressed && { opacity: pressedOpacity },
            ]}
          >
            <Text
              maxFontSizeMultiplier={fontScaleCap.control}
              style={[styles.label, { color: active ? colors.textInverse : colors.bgBrand }]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', columnGap: spacing.xs },
  tab: {
    flex: 1,
    // 40pt pills as drawn; the extra 4pt top/bottom comes from the row's spacing, not the pill.
    minHeight: sizes.headerAction,
    borderRadius: radii.shiftCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.tab, textAlign: 'center' },
});
