import { useCallback, useEffect, useRef } from 'react';

import { tapGuardMs } from '@/constants/theme';

/**
 * Wraps a press handler so rapid double-taps run it once. If the handler returns a promise the
 * lock holds until it settles (so a slow request can't be fired twice); otherwise for `tapGuardMs`.
 */
export function usePressGuard<Args extends unknown[]>(
  handler: ((...args: Args) => unknown) | undefined,
): (...args: Args) => void {
  const locked = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(handler);
  latest.current = handler;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return useCallback((...args: Args) => {
    if (locked.current || !latest.current) return;
    locked.current = true;
    const release = () => {
      locked.current = false;
    };
    try {
      const result = latest.current(...args);
      if (result instanceof Promise) result.then(release, release);
      else timer.current = setTimeout(release, tapGuardMs);
    } catch (error: unknown) {
      release();
      throw error;
    }
  }, []);
}
