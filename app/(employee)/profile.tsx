import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image, type ImageSource } from 'expo-image';

import { Button } from '@/components/Button';
import { FlowHeader } from '@/components/FlowHeader';
import { Screen } from '@/components/Screen';
import { TextLink } from '@/components/TextLink';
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
import { usePressGuard } from '@/hooks/usePressGuard';
import { useProfile } from '@/hooks/useProfile';
import { formatUsPhone } from '@/lib/onboarding';

const phoneIcon = require('@/assets/icons/phone.svg');
const mailIcon = require('@/assets/icons/mail-brand.svg');

// Figma "My profile" (361:18) vertical rhythm
const NAME_TO_CAPTION = scale(6);
const CAPTION_TO_LINK = scale(8);
const LINK_TO_ROWS = scale(37);
const ROW_HEIGHT = scale(84);
const ROW_PAD_TOP = scale(15);
const ROW_PAD_X = scale(22);
const ICON_TOP = scale(28);
const TEXT_LEFT = scale(16); // icon right edge (68) → text (84)
const LABEL_TO_VALUE = scale(6);
const CHEVRON_TOP = scale(26);
const ROWS_TO_CLOSE = scale(175);
const CLOSE_WIDTH = scale(251);

export default function ProfileScreen() {
  const { profile, loading } = useProfile();
  const phone = profile.phone ? `+1 ${formatUsPhone(profile.phone)}` : 'Add a phone number';
  const name = profile.fullName || `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <Screen scroll>
      <FlowHeader title="My profile" />

      {loading && name === '' ? (
        <View accessible accessibilityLabel="Loading your profile" style={styles.nameSkeleton} />
      ) : (
        <Text style={styles.name} accessibilityRole="header">
          {name}
        </Text>
      )}
      <Text style={styles.caption}>Payroll name</Text>
      <TextLink
        label="Contact support to update your name"
        onPress={() => router.push('/contact-support')}
        textStyle={typography.labelRelaxed}
        style={styles.nameLink}
      />

      <View style={styles.rows}>
        <ProfileRow
          icon={phoneIcon}
          label="Phone"
          value={phone}
          onPress={() => router.push('/update-phone')}
        />
        <ProfileRow
          icon={mailIcon}
          label="Email"
          value={profile.email}
          onPress={() => router.push('/update-email')}
        />
      </View>

      <Button
        size="compact"
        label="Close my account"
        onPress={() => router.push('/close-account')}
        style={styles.close}
      />
    </Screen>
  );
}

type ProfileRowProps = { icon: ImageSource; label: string; value: string; onPress: () => void };

const ProfileRow = memo(function ProfileRow({ icon, label, value, onPress }: ProfileRowProps) {
  const press = usePressGuard(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}`}
      accessibilityHint={`Change your ${label.toLowerCase()}`}
      onPress={press}
      style={({ pressed }) => [styles.row, pressed && { opacity: pressedOpacity }]}
    >
      <Image source={icon} style={styles.rowIcon} accessible={false} />
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue} numberOfLines={2}>
          {value}
        </Text>
      </View>
      <Text style={styles.chevron} accessibilityElementsHidden importantForAccessibility="no">
        ›
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  name: { ...typography.profileName, color: colors.textPrimary },
  nameSkeleton: {
    height: typography.profileName.lineHeight,
    width: '60%',
    borderRadius: radii.row,
    backgroundColor: colors.skeleton,
  },
  caption: { ...typography.helper, color: colors.textSecondary, marginTop: NAME_TO_CAPTION },
  nameLink: { marginTop: CAPTION_TO_LINK },
  rows: { marginTop: LINK_TO_ROWS, rowGap: spacing.md },
  row: {
    minHeight: ROW_HEIGHT, // grows with large text sizes instead of clipping
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: ROW_PAD_TOP,
    paddingBottom: ROW_PAD_TOP,
    paddingHorizontal: ROW_PAD_X - borders.thin,
    borderRadius: radii.card,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
  },
  rowIcon: { width: sizes.icon, height: sizes.icon, marginTop: ICON_TOP - ROW_PAD_TOP },
  rowText: { flex: 1, marginLeft: TEXT_LEFT, rowGap: LABEL_TO_VALUE },
  rowLabel: { ...typography.helper, color: colors.textSecondary },
  rowValue: { ...typography.bodySmStrong, color: colors.textPrimary },
  chevron: {
    ...typography.rowChevron,
    color: colors.textSecondary,
    marginTop: CHEVRON_TOP - ROW_PAD_TOP,
    marginLeft: spacing.xs,
  },
  close: { width: CLOSE_WIDTH, maxWidth: '100%', alignSelf: 'center', marginTop: ROWS_TO_CLOSE, marginBottom: spacing.gutter },
});
