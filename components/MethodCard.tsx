import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { borders, colors, radii, scale, sizes, typography } from '@/constants/theme';

const radioSelected = require('@/assets/icons/radio-selected.svg');
const radioDot = require('@/assets/icons/radio-dot.svg');
const radioUnselected = require('@/assets/icons/radio-unselected.svg');

type MethodCardProps = {
  icon: ImageSource;
  title: string;
  detail: string;
  selected: boolean;
  onPress: () => void;
};

// Figma offsets are from the card's outer edge; RN borders sit inside the box.
const PAD_LEFT = scale(20);
const PAD_RIGHT = scale(24);
const TEXT_TOP = scale(16);
const ICON_TEXT_GAP = scale(18);
const TITLE_DETAIL_GAP = scale(7);

/** Selectable verification-method card ("Verification — Choose method"). */
export const MethodCard = memo(function MethodCard({ icon, title, detail, selected, onPress }: MethodCardProps) {
  const border = selected ? borders.thick : borders.thin;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}, ${detail}`}
      onPress={onPress}
      style={[
        styles.card,
        {
          borderWidth: border,
          borderColor: selected ? colors.bgBrand : colors.borderDefault,
          paddingLeft: PAD_LEFT - border,
          paddingRight: PAD_RIGHT - border,
        },
      ]}
    >
      <Image source={icon} style={styles.icon} contentFit="contain" accessible={false} />
      <View style={[styles.text, { paddingTop: TEXT_TOP - border }]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <View style={styles.radio}>
        <Image source={selected ? radioSelected : radioUnselected} style={styles.radioRing} accessible={false} />
        {selected ? <Image source={radioDot} style={styles.radioDot} accessible={false} /> : null}
      </View>
    </Pressable>
  );
});

const DOT_INSET = (sizes.icon - sizes.radioDot) / 2;

const styles = StyleSheet.create({
  card: {
    minHeight: sizes.methodCard,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.card,
    backgroundColor: colors.bgSurface,
  },
  icon: { width: sizes.icon, height: sizes.icon },
  text: {
    flex: 1,
    paddingBottom: TEXT_TOP,
    alignSelf: 'stretch',
    marginLeft: ICON_TEXT_GAP,
    rowGap: TITLE_DETAIL_GAP,
  },
  title: { ...typography.cardTitle, color: colors.textPrimary },
  detail: { ...typography.bodySm, color: colors.textSecondary },
  radio: { width: sizes.icon, height: sizes.icon },
  radioRing: { width: sizes.icon, height: sizes.icon },
  radioDot: {
    position: 'absolute',
    top: DOT_INSET,
    left: DOT_INSET,
    width: sizes.radioDot,
    height: sizes.radioDot,
  },
});
