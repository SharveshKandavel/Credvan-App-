import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { useSession } from '@/hooks/useSession';
import { loadHomeSummary, type HomeSummary } from '@/lib/home';

/** Home/cash-out data for the signed-in employee; refreshes whenever the screen regains focus. */
export function useHomeSummary(): {
  summary: HomeSummary | null;
  loading: boolean;
  /** True when the latest load failed and there is nothing cached to show. */
  failed: boolean;
  /** Re-run the load after a failure (shows the spinner / skeleton again). */
  reload: () => void;
  /** True while a pull-to-refresh is in flight (content stays on screen). */
  refreshing: boolean;
  /** Pull-to-refresh: reload without clearing what is already shown. */
  refresh: () => void;
} {
  const { session } = useSession();
  const userId = session?.user.id;
  const [summary, setSummary] = useState<HomeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let active = true;
      loadHomeSummary(userId)
        .then((next) => {
          if (!active) return;
          setSummary(next);
          setFailed(false);
        })
        .catch(() => {
          // Keep showing the last good numbers; a failed refresh must not blank the balance.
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
      // `attempt` re-runs the load on "Try again" or pull-to-refresh.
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

  return { summary, loading, failed, reload, refreshing, refresh };
}
