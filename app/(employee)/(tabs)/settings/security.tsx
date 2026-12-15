import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { GlyphHeader } from '@/components/settings/GlyphHeader';
import { TabScreen } from '@/components/transfer/TabScreen';
import { borders, colors, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import { useProfile } from '@/hooks/useProfile';
import {
  BIOMETRIC_NAME,
  disableBiometricUnlock,
  enableBiometricUnlock,
  useBiometricEnabled,
} from '@/lib/security';

// Figma "Manage security" (673:221): two 16pt-radius cards, 16pt apart.
const CARD_GAP = spacing.md;
const HEADER_GAP = scale(49); // title ends 82, cards start 131

export default function ManageSecurityScreen() {
  const { profile } = useProfile();
  const biometricOn = useBiometricEnabled();

  const onToggle = async (next: boolean) => {
    try {
      if (!next) {
        await disableBiometricUnlock();
        return;
      }
      const result = await enableBiometricUnlock();
      if (result === 'unavailable') {
        Alert.alert(
          `${BIOMETRIC_NAME === 'FaceID' ? 'Face ID' : 'Biometrics'} isn’t set up`,
          'Set it up in your device settings first, then turn it on here.',
        );
      }
    } catch {
      Alert.alert('Couldn’t change this setting', 'Try again in a moment.');
    }
  };

  return (
    <TabScreen>
      <GlyphHeader title="Manage security" titleSize="sm" gap={HEADER_GAP} />

      <View style={styles.cards}>
        <View style={styles.card}>
          <View style={styles.text}>
            <Text style={styles.title}>{`Enable ${BIOMETRIC_NAME}`}</Text>
            <Text style={styles.subtitle}>{`Use ${BIOMETRIC_NAME} to unlock the app`}</Text>
          </View>
          <Switch
            accessibilityLabel={`Enable ${BIOMETRIC_NAME}`}
            accessibilityHint={`Use ${BIOMETRIC_NAME} to unlock the app`}
            value={biometricOn}
            onValueChange={onToggle}
            trackColor={{ true: colors.bgBrand, false: colors.borderDefault }}
            thumbColor={colors.bgSurface}
            ios_backgroundColor={colors.borderDefault}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.text}>
            <Text style={styles.title}>Forgot password</Text>
            <Text style={styles.subtitle}>Reset your app password</Text>
          </View>
          <Button
            variant="secondary"
            label="Reset"
            accessibilityHint="Sends a code to your email so you can set a new password"
            onPress={() => router.push({ pathname: '/forgot-password', params: { email: profile.email } })}
            style={styles.reset}
          />
        </View>
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  cards: { rowGap: CARD_GAP },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.docRow,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  text: { flex: 1, rowGap: 4 },
  title: { ...typography.linkStrong, color: colors.bgBrand },
  subtitle: { ...typography.micro, color: colors.bgBrand },
  // Figma's secondary button here is 80 wide and 56 tall, with a 16pt radius.
  reset: { width: scale(80), minHeight: sizes.button, borderRadius: radii.docRow, alignSelf: 'center' },
});
