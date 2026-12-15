import { Pressable, StyleSheet, Text, View } from 'react-native';
import { goBack } from '@/lib/navigation';
import { usePressGuard } from '@/hooks/usePressGuard';
import { Image } from 'expo-image';

import {
  borders,
  colors,
  designSafeArea,
  fontScaleCap,
  pressedOpacity,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';

const closeIcon = require('@/assets/icons/close.svg');

// Figma account / cash-out frames: "‹" at y=50, title at y=56, close icon 30pt from the right.
const ROW_TOP = scale(50);
const ROW_HEIGHT = scale(32);
const GLYPH_WIDTH = scale(36);
const CLOSE_RIGHT_INSET = scale(6); // 30pt from the edge minus the 24pt gutter
export const FLOW_HEADER_GAP = scale(38);
const ROW_TO_CONTENT = FLOW_HEADER_GAP; // header row ends 82, heading starts 120
const HELP_SIZE = sizes.helpButton;
const HELP_TO_CLOSE = scale(14);
const TITLE_INSET = GLYPH_WIDTH + scale(8);
const TITLE_INSET_WITH_HELP = scale(86);

type FlowHeaderProps = {
  title: string;
  onBack?: () => void;
  /** Shows the ✕ that leaves the whole flow. */
  onClose?: () => void;
  /** Circled "?" left of the close icon (Cash out — Amount). */
  onHelp?: () => void;
  /** The Amount frame draws its header in brand blue; every other frame uses primary text. */
  tone?: 'primary' | 'brand';
  /** Space under the header row; Figma varies it slightly per flow (default 38). */
  gap?: number;
};

/** Back glyph + centered title + optional close, shared by profile and cash-out flows. */
export function FlowHeader({
  title,
  onBack = goBack,
  onClose,
  onHelp,
  tone = 'primary',
  gap = ROW_TO_CONTENT,
}: FlowHeaderProps) {
  const color = tone === 'brand' ? colors.bgBrand : colors.textPrimary;
  const glyphSlopV = Math.max(0, (sizes.touchTarget - ROW_HEIGHT) / 2);
  const closeSlop = (sizes.touchTarget - sizes.iconMd) / 2;
  const back = usePressGuard(onBack);
  const close = usePressGuard(onClose);
  const help = usePressGuard(onHelp);
  return (
    <View style={[styles.row, { marginBottom: gap }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={{ top: glyphSlopV, bottom: glyphSlopV, left: 12, right: 8 }}
        onPress={back}
        style={({ pressed }) => [styles.back, pressed && { opacity: pressedOpacity }]}
      >
        <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={[styles.glyph, { color }]}>‹</Text>
      </Pressable>
      <Text
        style={[styles.title, { color }, onHelp ? styles.titleWithHelp : null]}
        numberOfLines={1}
        maxFontSizeMultiplier={fontScaleCap.chrome}
        accessibilityRole="header"
      >
        {title}
      </Text>
      <View style={styles.trailing}>
        {onHelp ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Help"
            accessibilityHint="Opens help for this step"
            hitSlop={(sizes.touchTarget - HELP_SIZE) / 2}
            onPress={help}
            style={({ pressed }) => [styles.help, pressed && { opacity: pressedOpacity }]}
          >
            <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={styles.helpGlyph}>?</Text>
          </Pressable>
        ) : null}
        {onClose ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            accessibilityHint="Leaves this flow"
            hitSlop={closeSlop}
            onPress={close}
            style={({ pressed }) => pressed && { opacity: pressedOpacity }}
          >
            <Image source={closeIcon} style={styles.closeIcon} accessible={false} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    // Figma's 50pt offset assumes a 62pt inset; on phones with a shorter status bar it would
    // land inside the clock/battery row, so never sit closer than 10pt below the safe area.
    marginTop: Math.max(ROW_TOP - designSafeArea.top, spacing.sm),
    minHeight: ROW_HEIGHT,
    justifyContent: 'center',
  },
  back: { position: 'absolute', left: 0, width: GLYPH_WIDTH },
  glyph: { ...typography.flowBackGlyph },
  // Padded so a long title can never run under the back glyph or close icon.
  title: {
    ...typography.headerTitle,
    textAlign: 'center',
    marginHorizontal: TITLE_INSET,
  },
  titleWithHelp: { marginHorizontal: TITLE_INSET_WITH_HELP },
  trailing: {
    position: 'absolute',
    right: CLOSE_RIGHT_INSET,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: HELP_TO_CLOSE,
  },
  help: {
    width: HELP_SIZE,
    height: HELP_SIZE,
    borderRadius: HELP_SIZE / 2,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpGlyph: { ...typography.headerTitle, color: colors.bgBrand },
  closeIcon: { width: sizes.iconMd, height: sizes.iconMd },
});
