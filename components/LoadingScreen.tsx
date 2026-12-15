import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, radii, shadows, sizes } from '@/constants/theme';

const logo = require('@/assets/images/credvan-logo-center.jpg');

/**
 * "ONB 00 — Loading": brand background with the centred logo, which slides in from the
 * left edge. Uses no custom fonts. Reduced-motion users get the logo in place, no slide.
 */
export function LoadingScreen() {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  // Start fully off-screen: half the screen plus half the logo left of centre.
  const offscreen = -(width + sizes.logo.width) / 2;
  const translateX = useSharedValue(reduceMotion ? 0 : offscreen);

  useEffect(() => {
    translateX.value = withTiming(0, {
      duration: reduceMotion ? 0 : motion.logoSlideIn,
      easing: Easing.out(Easing.cubic),
    });
  }, [reduceMotion, translateX]);

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading Credvan"
    >
      <StatusBar style="light" />
      <Animated.View style={[styles.logoFrame, slide]}>
        <Image source={logo} style={styles.logo} contentFit="cover" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoFrame: {
    ...sizes.logo,
    ...shadows.logo,
    borderRadius: radii.logo,
    backgroundColor: colors.bgBrand,
  },
  logo: { ...sizes.logo, borderRadius: radii.logo },
});
