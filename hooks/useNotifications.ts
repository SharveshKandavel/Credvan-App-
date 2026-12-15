import { useCallback, useEffect, useState } from 'react';

import { loadNotifications, type NotificationItem } from '@/lib/notifications';

/** Notification list plus mark-read actions. Read state is local until the table exists. */
export function useNotifications() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadNotifications()
      .then((next) => {
        if (!active) return;
        setItems(next);
        setFailed(false);
      })
      .catch(() => {
        // Say so (with a retry) instead of pretending there is nothing new.
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setLoading(true);
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  const markRead = useCallback((id: string) => {
    setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setItems((list) => list.map((n) => (n.read ? n : { ...n, read: true })));
  }, []);

  const unreadCount = items.filter((n) => !n.read).length;
  return { items, loading, failed, reload, unreadCount, markRead, markAllRead };
}
