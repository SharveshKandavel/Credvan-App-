import { SAMPLE_DATA } from '@/lib/constants';
import { formatDateMedium } from '@/lib/format';
import { supabase } from '@/lib/supabase';

export type CashOutStatus = 'processing' | 'completed' | 'failed';

export type CashOutEntry = {
  id: string;
  amountCents: number;
  status: CashOutStatus;
  /** ISO timestamp. */
  at: string;
};

export type EarningsEntry = {
  /** Local day, "YYYY-MM-DD". */
  day: string;
  minutes: number;
  /** Estimated gross pay before taxes and deductions. */
  grossCents: number;
};

export type Activity = { cashOuts: CashOutEntry[]; earnings: EarningsEntry[] };

export type ActivitySection<T> = { key: string; title: string; items: T[] };

/** advance_requests.status: pending/approved are still in flight, disbursed has landed. */
function toCashOutStatus(status: string | null): CashOutStatus {
  if (status === 'disbursed') return 'completed';
  if (status === 'failed') return 'failed';
  return 'processing';
}

const localDay = (iso: string): string => {
  const d = new Date(iso);
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

/** "6 hrs", "7.5 hrs", "1 hr" */
export function formatHours(minutes: number): string {
  const hours = Math.round((minutes / 60) * 10) / 10;
  return `${hours} ${hours === 1 ? 'hr' : 'hrs'}`;
}

/** Newest first, one section per calendar day, titled like "Oct 8, 2026". */
export function groupCashOuts(entries: CashOutEntry[]): ActivitySection<CashOutEntry>[] {
  const sorted = [...entries].sort((a, b) => b.at.localeCompare(a.at));
  const map = new Map<string, CashOutEntry[]>();
  for (const e of sorted) map.set(localDay(e.at), [...(map.get(localDay(e.at)) ?? []), e]);
  return [...map.entries()].map(([key, items]) => ({
    key,
    title: formatDateMedium(new Date(items[0]?.at ?? key)),
    items,
  }));
}

export function groupEarnings(entries: EarningsEntry[]): ActivitySection<EarningsEntry>[] {
  return [...entries]
    .sort((a, b) => b.day.localeCompare(a.day))
    .map((e) => {
      const [y = 0, m = 1, d = 1] = e.day.split('-').map(Number);
      return { key: e.day, title: formatDateMedium(new Date(y, m - 1, d)), items: [e] };
    });
}

/** Figma's sample lists (Activity 581:227 / 581:268), shown only in development builds. */
const RATE_CENTS = 2100;
const SAMPLE: Activity = {
  cashOuts: [
    { id: 's1', amountCents: 15000, status: 'processing', at: '2026-10-08T15:00:00' },
    { id: 's2', amountCents: 5000, status: 'completed', at: '2026-10-05T15:00:00' },
    { id: 's3', amountCents: 10000, status: 'completed', at: '2026-10-02T15:00:00' },
  ],
  earnings: [
    { day: '2026-10-07', minutes: 360 },
    { day: '2026-10-06', minutes: 480 },
    { day: '2026-10-05', minutes: 450 },
    { day: '2026-10-02', minutes: 480 },
  ].map((e) => ({ ...e, grossCents: Math.round((e.minutes * RATE_CENTS) / 60) })),
};

/**
 * Cash-outs come from `advance_requests`; earnings are derived from completed shifts (hours ×
 * the employee's rate), grouped by day. Reads only. Development builds fall back to the Figma
 * sample for a tab that has no data yet.
 */
export async function loadActivity(userId: string): Promise<Activity> {
  const { data: employee, error: employeeError } = await supabase
    .from('employees')
    .select('id, hourly_rate_cents')
    .eq('profile_id', userId)
    .is('archived_at', null)
    .maybeSingle();
  if (employeeError) throw new Error('activity: employee load failed');

  let cashOuts: CashOutEntry[] = [];
  let earnings: EarningsEntry[] = [];

  if (employee) {
    const { data: advances, error: advanceError } = await supabase
      .from('advance_requests')
      .select('id, amount_cents, status, created_at')
      .eq('employee_id', employee.id)
      .order('created_at', { ascending: false })
      .limit(100);
    if (advanceError) throw new Error('activity: cash-outs load failed');
    cashOuts = (advances ?? []).map((a) => ({
      id: a.id,
      amountCents: a.amount_cents,
      status: toCashOutStatus(a.status),
      at: a.created_at ?? new Date().toISOString(),
    }));

    const { data: shifts, error: shiftError } = await supabase
      .from('shifts')
      .select('clock_in, clock_out')
      .eq('claimed_by', employee.id)
      .eq('status', 'completed')
      .is('archived_at', null)
      .order('clock_in', { ascending: false })
      .limit(200);
    if (shiftError) throw new Error('activity: earnings load failed');
    const byDay = new Map<string, number>();
    for (const s of shifts ?? []) {
      const minutes = Math.round((new Date(s.clock_out).getTime() - new Date(s.clock_in).getTime()) / 60_000);
      const day = localDay(s.clock_in);
      byDay.set(day, (byDay.get(day) ?? 0) + minutes);
    }
    earnings = [...byDay.entries()].map(([day, minutes]) => ({
      day,
      minutes,
      grossCents: Math.round((minutes * employee.hourly_rate_cents) / 60),
    }));
  }

  if (SAMPLE_DATA) {
    return {
      cashOuts: cashOuts.length > 0 ? cashOuts : SAMPLE.cashOuts,
      earnings: earnings.length > 0 ? earnings : SAMPLE.earnings,
    };
  }
  return { cashOuts, earnings };
}
