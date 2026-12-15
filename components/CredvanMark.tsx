import { View } from 'react-native';
import { Image } from 'expo-image';

const artwork = require('@/assets/images/credvan-logo-transparent.png');

type CredvanMarkProps = { width: number; height: number };

/**
 * The Credvan van-and-dollar mark. The artwork is a wide transparent canvas with the mark in the
 * middle, so it is cropped the same way Figma crops it.
 */
export function CredvanMark({ width, height }: CredvanMarkProps) {
  return (
    <View style={{ width, height, overflow: 'hidden' }} accessibilityLabel="Credvan" accessible>
      <Image
        source={artwork}
        contentFit="fill"
        accessibilityIgnoresInvertColors
        style={{ position: 'absolute', width: '181.82%', height: '312.5%', left: '-40%', top: '-100%' }}
      />
    </View>
  );
}
