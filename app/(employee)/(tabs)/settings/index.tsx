import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import Constants from 'expo-constants';

import { SettingsRow } from '@/components/settings/SettingsRow';
import { SettingsSection } from '@/components/settings/SettingsSection';
import { TabScreen } from '@/components/transfer/TabScreen';
import {
  borders,
  colors,
  pressedOpacity,
  radii,
  scale,
  sizes,
  spacing,
  typography,
} from '@/constants/theme';
import { useProfile } from '@/hooks/useProfile';
import { signOut } from '@/lib/auth';
import { formatUsPhone } from '@/lib/onboarding';

const icons = {
  user: require('@/assets/icons/settings/user.svg'),
  wallet: require('@/assets/icons/settings/wallet.svg'),
  building: require('@/assets/icons/settings/building.svg'),
  card: require('@/assets/icons/settings/credit-card.svg'),
  settings: require('@/assets/icons/settings/settings.svg'),
  file: require('@/assets/icons/settings/file-text.svg'),
  star: require('@/assets/icons/settings/star.svg'),
  shield: require('@/assets/icons/settings/shield.svg'),
  help: require('@/assets/icons/settings/help-circle.svg'),
  message: require('@/assets/icons/settings/message-square.svg'),
  book: require('@/assets/icons/settings/book-open.svg'),
  logOut: require('@/assets/icons/settings/log-out.svg'),
};

// Figma "Settings" (612:343): sections are 32pt apart, the title sits 48pt below the top.
const SECTION_GAP = scale(32);
const TITLE_GAP = spacing.xs;
const LOGOUT_PAD = spacing.gutter;

export default function SettingsScreen() {
  const { profile } = useProfile();
  const [signingOut, setSigningOut] = useState(false);
  const name = profile.fullName || `${profile.firstName} ${profile.lastName}`.trim();
  const phone = profile.phone ? `+1 ${formatUsPhone(profile.phone)}` : profile.email;
  const version = Constants.expoConfig?.version ?? '';

  const runLogOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      router.replace('/welcome');
    } catch {
      Alert.alert('Couldn’t log out', 'Check your connection and try again.');
    } finally {
      setSigningOut(false);
    }
  };

  // One accidental tap on the last row shouldn't end the session.
  const onLogOut = () =>
    Alert.alert('Log out of Credvan?', 'You’ll need to sign in again to cash out or book shifts.', [
      { text: 'Stay signed in', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: runLogOut },
    ]);

  const onRate = () =>
    Alert.alert('Rate Credvan', 'Rating opens the App Store once Credvan is published there.');

  return (
    <TabScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Settings
        </Text>
        <Text style={styles.subtitle}>Manage your account, money, preferences, and support.</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name || 'My profile'}. ${phone}. Open your profile`}
        onPress={() => router.push('/profile')}
        style={({ pressed }) => [styles.profile, pressed && { opacity: pressedOpacity }]}
      >
        <View style={styles.avatar}>
          <Image source={icons.user} style={styles.avatarIcon} accessible={false} />
        </View>
        <View style={styles.profileText}>
          <Text style={styles.name} numberOfLines={1}>
            {name || 'My profile'}
          </Text>
          <Text style={styles.phone} numberOfLines={1}>
            {phone}
          </Text>
        </View>
      </Pressable>

      <SettingsSection icon={icons.wallet} title="Money">
        <SettingsRow icon={icons.building} label="Linked bank account" onPress={() => router.push('/transfer/bank')} />
        <SettingsRow icon={icons.card} label="Manage debit cards" onPress={() => router.push('/transfer/cards')} />
      </SettingsSection>

      <SettingsSection icon={icons.settings} title="Preferences">
        <SettingsRow icon={icons.file} label="Document center" onPress={() => router.push('/settings/documents')} />
        <SettingsRow icon={icons.star} label="Rate Credvan in the App Store" onPress={onRate} />
        <SettingsRow icon={icons.shield} label="Manage security" onPress={() => router.push('/settings/security')} />
      </SettingsSection>

      <SettingsSection icon={icons.help} title="Support">
        <SettingsRow icon={icons.message} label="Share feedback" onPress={() => router.push('/settings/feedback')} />
        <SettingsRow icon={icons.book} label="Help center" onPress={() => router.push('/settings/help')} />
      </SettingsSection>

      <View style={styles.logout}>
        <SettingsRow tone="navy" icon={icons.logOut} label="Log out" onPress={onLogOut} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.version}>{`App version ${version}`.trim()}</Text>
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.sm, rowGap: SECTION_GAP },
  header: { rowGap: TITLE_GAP },
  title: { ...typography.heading, color: colors.bgBrand },
  subtitle: { ...typography.link, color: colors.textSecondary },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.md,
    padding: spacing.gutter,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radii.full,
    backgroundColor: colors.bgBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: { width: sizes.iconUser, height: sizes.iconUser },
  profileText: { flex: 1, rowGap: 4 },
  name: { ...typography.sectionTitle, color: colors.bgBrand },
  phone: { ...typography.link, color: colors.textSecondary },
  logout: {
    padding: LOGOUT_PAD,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  footer: { alignItems: 'center', paddingVertical: spacing.md },
  version: { ...typography.labelSmall, color: colors.textSecondary },
});
