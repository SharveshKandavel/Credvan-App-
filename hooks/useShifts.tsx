import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';

import { useSession } from '@/hooks/useSession';
import {
  bookShift,
  cancelShift,
  loadShifts,
  shiftsOverlap,
  type BookResult,
  type CancelResult,
  type Shift,
} from '@/lib/shifts';

type ShiftsContextValue = {
  loading: boolean;
  failed: boolean;
  /** Retry after a failed load. */
  reload: () => void;
  available: Shift[];
  booked: Shift[];
  getShift: (id: string) => Shift | undefined;
  /** True when the employee already has a booking that overlaps this shift. */
  overlapsBooking: (shift: Shift) => boolean;
  book: (id: string) => Promise<BookResult>;
  cancel: (id: string) => Promise<CancelResult>;
};

const ShiftsContext = createContext<ShiftsContextValue | null>(null);

/** Shifts for the Shifts tab and its detail/confirmation screens; refreshed whenever the tab regains focus. */
export function ShiftsProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id;
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Shifts canceled in this session; keeps them released even if a refresh returns the old booking.
  const [canceled, setCanceled] = useState<ReadonlySet<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let active = true;
      loadShifts(userId)
        .then((next) => {
          if (!active) return;
          setShifts(next);
          setFailed(false);
        })
        .catch(() => {
          if (active) setFailed(true);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
      // `attempt` re-runs the load when the user taps "Try again".
    }, [userId, attempt]),
  );

  const reload = useCallback(() => {
    setLoading(true);
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo<ShiftsContextValue>(() => {
    const list = shifts.map((s) => (canceled.has(s.id) ? { ...s, status: 'open' as const } : s));
    const booked = list.filter((s) => s.status === 'booked');
    return {
      loading,
      failed,
      reload,
      available: list.filter((s) => s.status === 'open'),
      booked,
      getShift: (id) => list.find((s) => s.id === id),
      overlapsBooking: (shift) => booked.some((b) => b.id !== shift.id && shiftsOverlap(b, shift)),
      book: async (id) => {
        const result = await bookShift(id);
        if (result === 'booked') {
          setCanceled((set) => {
            const next = new Set(set);
            next.delete(id);
            return next;
          });
          setShifts((current) => current.map((s) => (s.id === id ? { ...s, status: 'booked' } : s)));
        } else if (result === 'unavailable') {
          // Someone else took it: drop it so it disappears from the lists.
          setShifts((current) => current.filter((s) => s.id !== id));
        }
        return result;
      },
      cancel: async (id) => {
        const result = await cancelShift(id);
        if (result === 'canceled') {
          setCanceled((set) => new Set(set).add(id));
          setShifts((current) => current.map((s) => (s.id === id ? { ...s, status: 'open' } : s)));
        }
        return result;
      },
    };
  }, [shifts, canceled, loading, failed, reload]);

  return <ShiftsContext.Provider value={value}>{children}</ShiftsContext.Provider>;
}

export function useShifts(): ShiftsContextValue {
  const ctx = useContext(ShiftsContext);
  if (!ctx) throw new Error('useShifts must be used inside ShiftsProvider');
  return ctx;
}
