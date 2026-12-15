import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { useSession } from '@/hooks/useSession';
import { loadActivity, type Activity } from '@/lib/activity';

/** Cash-out history and earnings for the signed-in employee; refreshes when the tab regains focus. */
export function useActivity(): {
  activity: Activity | null;
  loading: boolean;
  failed: boolean;
  /** Re-run the load after a failure (shows the skeleton again). */
  reload: () => void;
  refreshing: boolean;
  /** Pull-to-refresh keeps the current list on screen (no skeleton) while it reloads. */
  refresh: () => void;
} {
  const { session } = useSession();
  const userId = session?.user.id;
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let active = true;
      loadActivity(userId)
        .then((next) => {
          if (!active) return;
          setActivity(next);
          setFailed(false);
        })
        .catch(() => {
          if (active) setFailed(true);
        })
        .finally(() => {
          if (!active) return;
          setLoading(false);
          setRefreshing(false);
        });
      return () => {
        active = false;
      };
    }, [userId, attempt]),
  );

  const reload = useCallback(() => {
    setLoading(true);
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setAttempt((n) => n + 1);
  }, []);

  return { activity, loading, failed, reload, refreshing, refresh };
}
