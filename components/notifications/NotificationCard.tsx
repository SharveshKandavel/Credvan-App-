import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

import { borders, colors, pressedOpacity, radii, scale, sizes, spacing, typography } from '@/constants/theme';
import { formatNotificationTime, type NotificationItem, type NotificationKind } from '@/lib/notifications';

const unreadDot = require('@/assets/icons/notifications/unread-dot.svg');

const KIND_ICONS: Record<NotificationKind, ImageSource> = {
  transfer_requested: require('@/assets/icons/notifications/transfer.svg'),
  earnings_updated: require('@/assets/icons/notifications/wallet.svg'),
  transfer_completed: require('@/assets/icons/notifications/check-circle.svg'),
  upcoming_shift: require('@/assets/icons/notifications/clock.svg'),
  phone_updated: require('@/assets/icons/notifications/phone.svg'),
  email_updated: require('@/assets/icons/mail-brand.svg'),
};

type NotificationCardProps = { item: NotificationItem; onPress: (id: string) => void };

/** One row of the Notifications list: tinted background + dot while unread. */
export const NotificationCard = memo(function NotificationCard({ item, onPress }: NotificationCardProps) {
  const time = formatNotificationTime(item.createdAt);
  const muted = item.read ? colors.textSecondary : colors.textSecondaryOnTint;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.read ? '' : 'Unread. '}${item.title}. ${item.body} ${time}`}
      accessibilityHint={item.read ? undefined : 'Marks this notification as read'}
      onPress={() => onPress(item.id)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: item.read ? colors.bgSurface : colors.bgAccentSubtle },
        pressed && { opacity: pressedOpacity },
      ]}
    >
      <View style={styles.iconBox}>
        <Image source={KIND_ICONS[item.kind]} style={styles.icon} accessible={false} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, { color: muted }]}>{item.title}</Text>
        <Text style={styles.body}>{item.body}</Text>
        <Text style={[styles.time, { color: muted }]}>{time}</Text>
      </View>
      {item.read ? null : <Image source={unreadDot} style={styles.dot} accessible={false} />}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.sm,
    paddingHorizontal: spacing.xl - spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radii.notification,
    borderWidth: borders.thin,
    borderColor: colors.borderDefault,
  },
  iconBox: {
    width: sizes.notifIcon,
    height: sizes.notifIcon,
    borderRadius: radii.field,
    backgroundColor: colors.bgAccentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: sizes.iconMd, height: sizes.iconMd },
  text: { flex: 1, rowGap: scale(4) },
  // Figma sets the title in secondary grey and the message in primary — kept as designed.
  title: { ...typography.notifTitle },
  body: { ...typography.notifBody, color: colors.textPrimary },
  time: { ...typography.notifTime },
  dot: { width: sizes.unreadDot, height: sizes.unreadDot },
});
