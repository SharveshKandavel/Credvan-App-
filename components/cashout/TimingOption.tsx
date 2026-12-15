import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { borders, colors, fontScaleCap, pressedOpacity, radii, scale, sizes, typography } from '@/constants/theme';

const radioOff = require('@/assets/icons/option-radio-off.svg');
const radioOn = require('@/assets/icons/option-radio-on.svg');

type TimingOptionProps = {
  icon: ImageSource;
  title: string;
  detail: string;
  /** "Free" or "$5.99". */
  fee: string;
  selected: boolean;
  onPress: () => void;
};

// Figma "Standard option" (338:35), offsets from the card's outer edge.
const PAD_LEFT = scale(23);
const ICON_TOP = scale(25);
const TEXT_LEFT = scale(15); // icon right edge (71) → text (86)
const TEXT_TOP = scale(17);
const TITLE_TO_DETAIL = scale(8);
const RADIO_TOP = scale(18);
const RADIO_RIGHT = scale(20);
const FEE_TOP = scale(48);
const FEE_RIGHT = scale(40);
const FEE_RESERVE = scale(92); // keeps long detail text clear of the fee column

/** Selectable delivery-speed card on "Cash out — Choose timing". */
export const TimingOption = memo(function TimingOption({ icon, title, detail, fee, selected, onPress }: TimingOptionProps) {
  const border = selected ? borders.thick : borders.thin;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}. ${detail}. Fee: ${fee}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: pressedOpacity },
        {
          borderWidth: border,
          borderColor: selected ? colors.bgBrand : colors.borderDefault,
          backgroundColor: selected ? colors.bgApp : colors.bgSurface,
          paddingLeft: PAD_LEFT - border,
          paddingRight: FEE_RESERVE - border,
        },
      ]}
    >
      <Image source={icon} style={[styles.icon, { marginTop: ICON_TOP - border }]} accessible={false} />
      <View style={[styles.text, { paddingTop: TEXT_TOP - border }]}>
        <Text style={styles.title} maxFontSizeMultiplier={fontScaleCap.control}>
          {title}
        </Text>
        <Text style={styles.detail} maxFontSizeMultiplier={fontScaleCap.control}>
          {detail}
        </Text>
      </View>
      <Image
        source={selected ? radioOn : radioOff}
        style={[styles.radio, { top: RADIO_TOP - border, right: RADIO_RIGHT - border }]}
        accessible={false}
      />
      <Text
        maxFontSizeMultiplier={fontScaleCap.control}
        style={[styles.fee, { top: FEE_TOP - border, right: FEE_RIGHT - border }]}
      >
        {fee}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    minHeight: sizes.optionCard,
    flexDirection: 'row',
    borderRadius: radii.card,
  },
  icon: { width: sizes.iconMd, height: sizes.iconMd },
  text: { flex: 1, marginLeft: TEXT_LEFT, rowGap: TITLE_TO_DETAIL },
  title: { ...typography.cardTitle, color: colors.textPrimary },
  detail: { ...typography.caption, color: colors.textSecondary },
  radio: { position: 'absolute', width: sizes.optionRadio, height: sizes.optionRadio },
  fee: { ...typography.bodySmStrong, color: colors.textPrimary, position: 'absolute', textAlign: 'right' },
});
