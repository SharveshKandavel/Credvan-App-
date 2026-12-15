import { SAMPLE_DATA } from '@/lib/constants';
import { formatShortDate } from '@/lib/format';

export type NotificationKind =
  | 'transfer_requested'
  | 'earnings_updated'
  | 'transfer_completed'
  | 'upcoming_shift'
  | 'phone_updated'
  | 'email_updated';

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** ISO timestamp. */
  createdAt: string;
  read: boolean;
};

export type NotificationGroup = {
  key: 'today' | 'yesterday' | 'earlier';
  title: string;
  items: NotificationItem[];
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Today / Yesterday / Earlier buckets, newest first within each. Empty groups are dropped. */
export function groupNotifications(items: NotificationItem[], now: Date = new Date()): NotificationGroup[] {
  const today = startOfDay(now);
  const yesterday = today - 24 * HOUR;
  const sorted = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const buckets: NotificationGroup[] = [
    { key: 'today', title: 'Today', items: [] },
    { key: 'yesterday', title: 'Yesterday', items: [] },
    { key: 'earlier', title: 'Earlier', items: [] },
  ];
  for (const item of sorted) {
    const day = startOfDay(new Date(item.createdAt));
    const bucket = day >= today ? buckets[0] : day >= yesterday ? buckets[1] : buckets[2];
    bucket?.items.push(item);
  }
  return buckets.filter((b) => b.items.length > 0);
}

/** "10 minutes ago", "1 hour ago", "Yesterday, 3:20 PM", "Oct 2" — matches the Figma copy. */
export function formatNotificationTime(iso: string, now: Date = new Date()): string {
  const created = new Date(iso);
  const diff = now.getTime() - created.getTime();
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;
  if (diff < MINUTE) return 'Just now';
  if (diff < HOUR && startOfDay(created) === startOfDay(now)) return plural(Math.floor(diff / MINUTE), 'minute');
  if (startOfDay(created) === startOfDay(now)) return plural(Math.floor(diff / HOUR), 'hour');
  if (startOfDay(created) === startOfDay(now) - 24 * HOUR) {
    const time = created.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `Yesterday, ${time}`;
  }
  // "Mon, Oct 5" → "Oct 5"
  return formatShortDate(created).replace(/^\w+,\s*/, '');
}

/** Figma's sample list (Notifications 365:18), relative to now so the grouping is exercised. */
function sampleNotifications(now: Date): NotificationItem[] {
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const yesterdayAt = (h: number, m: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, h, m).toISOString();
  return [
    {
      id: 'sample-1',
      kind: 'transfer_requested',
      title: 'Transfer requested',
      body: 'Your $150.00 cash-out is being processed.',
      createdAt: ago(10 * MINUTE),
      read: false,
    },
    {
      id: 'sample-2',
      kind: 'earnings_updated',
      title: 'Earnings updated',
      body: 'Your available cash-out balance has changed.',
      createdAt: ago(HOUR),
      read: false,
    },
    {
      id: 'sample-3',
      kind: 'transfer_completed',
      title: 'Transfer completed',
      body: 'Your $75.00 transfer is complete.',
      createdAt: yesterdayAt(15, 20),
      read: true,
    },
    {
      id: 'sample-4',
      kind: 'upcoming_shift',
      title: 'Upcoming shift',
      body: 'Your shift starts tomorrow at 4:00 PM.',
      createdAt: yesterdayAt(12, 0),
      read: true,
    },
    {
      id: 'sample-5',
      kind: 'phone_updated',
      title: 'Phone number updated',
      body: 'Your account’s phone number was changed.',
      createdAt: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 9, 10, 0).toISOString(),
      read: true,
    },
  ];
}

/**
 * Loads the signed-in user's notifications.
 *
 * The `notifications` table is drafted in supabase/migrations/20261011120000_notifications.sql
 * and not applied yet, so release builds show the empty state. Development builds show Figma's
 * sample list so the screen can be reviewed.
 */
export async function loadNotifications(): Promise<NotificationItem[]> {
  // TODO(backend): select from public.notifications once the migration is applied and
  // types/supabase.ts is regenerated; filter `.is('archived_at', null)`, newest first.
  return SAMPLE_DATA ? sampleNotifications(new Date()) : [];
}
