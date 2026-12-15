import { SIMULATE_SHIFT_CANCEL } from '@/lib/constants';
import { formatShortDate } from '@/lib/format';
import { supabase } from '@/lib/supabase';

/** open = a Premium Shift anyone at the employer can book; booked = claimed by this employee. */
export type Shift = {
  id: string;
  title: string;
  employerName: string | null;
  /** ISO timestamps. */
  clockIn: string;
  clockOut: string;
  location: string | null;
  address: string | null;
  /** The employee's own hourly rate, used for the earnings estimate. */
  hourlyRateCents: number;
  status: 'open' | 'booked';
};

/** Share of a completed shift's gross pay that unlocks right away. Display only: the server decides. */
export const ACCESS_PERCENT = 60;

export type BookResult = 'booked' | 'unavailable' | 'overlap';

export class ShiftFailure extends Error {}

export function shiftMinutes(shift: Pick<Shift, 'clockIn' | 'clockOut'>): number {
  return Math.round((new Date(shift.clockOut).getTime() - new Date(shift.clockIn).getTime()) / 60_000);
}

/** "6 hours", "1 hour", "4.5 hours" */
export function hoursLabel(shift: Pick<Shift, 'clockIn' | 'clockOut'>): string {
  const hours = Math.round((shiftMinutes(shift) / 60) * 10) / 10;
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

/** Estimated gross pay in cents: minutes × hourly rate ÷ 60, rounded to the cent. */
export function grossCents(shift: Pick<Shift, 'clockIn' | 'clockOut' | 'hourlyRateCents'>): number {
  return Math.round((shiftMinutes(shift) * shift.hourlyRateCents) / 60);
}

/** Amount that unlocks right after the shift is verified. */
export function accessCents(shift: Pick<Shift, 'clockIn' | 'clockOut' | 'hourlyRateCents'>): number {
  return Math.round((grossCents(shift) * ACCESS_PERCENT) / 100);
}

/** Local calendar day as "YYYY-MM-DD", used to group shifts under calendar cells. */
export function dayKey(date: Date): string {
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function shiftDayKey(shift: Pick<Shift, 'clockIn'>): string {
  return dayKey(new Date(shift.clockIn));
}

export function shiftsOverlap(a: Pick<Shift, 'clockIn' | 'clockOut'>, b: Pick<Shift, 'clockIn' | 'clockOut'>): boolean {
  return new Date(a.clockIn) < new Date(b.clockOut) && new Date(b.clockIn) < new Date(a.clockOut);
}

export function mapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/**
 * Upcoming Premium Shifts at the signed-in employee's employer, plus the ones they've booked.
 * Reads only; booking goes through the `book_shift` database function.
 */
export async function loadShifts(userId: string): Promise<Shift[]> {
  const { data: employee, error: employeeError } = await supabase
    .from('employees')
    .select('id, employer_id, hourly_rate_cents')
    .eq('profile_id', userId)
    .is('archived_at', null)
    .maybeSingle();
  if (employeeError) throw new ShiftFailure('employee load failed');
  // Not matched to an employer yet: nothing to show.
  if (!employee?.employer_id) return [];

  const { data: employer } = await supabase
    .from('employers')
    .select('company_name')
    .eq('id', employee.employer_id)
    .is('archived_at', null)
    .maybeSingle();

  const { data: rows, error } = await supabase
    .from('shifts')
    .select('id, title, clock_in, clock_out, is_premium, status, claimed_by, location_name, address')
    .eq('employer_id', employee.employer_id)
    .is('archived_at', null)
    .gte('clock_out', new Date().toISOString())
    .order('clock_in', { ascending: true });
  if (error) throw new ShiftFailure('shifts load failed');

  const shifts: Shift[] = [];
  for (const row of rows ?? []) {
    const mine = row.claimed_by === employee.id && row.status === 'claimed';
    const open = row.status === 'open' && row.is_premium === true;
    if (!mine && !open) continue;
    shifts.push({
      id: row.id,
      title: row.title,
      employerName: employer?.company_name ?? null,
      clockIn: row.clock_in,
      clockOut: row.clock_out,
      location: row.location_name,
      address: row.address,
      hourlyRateCents: employee.hourly_rate_cents,
      status: mine ? 'booked' : 'open',
    });
  }
  return shifts;
}

/** Claims a shift. The database checks availability and overlaps atomically. */
export async function bookShift(shiftId: string): Promise<BookResult> {
  const { data, error } = await supabase.rpc('book_shift', { p_shift_id: shiftId });
  if (error) throw new ShiftFailure('We couldn’t book this shift. Check your connection and try again.');
  return data === 'booked' || data === 'overlap' ? data : 'unavailable';
}

/** A booked shift can't be canceled within this many hours of its start. */
export const CANCEL_WINDOW_HOURS = 24;

/** The last moment a booking can still be canceled. */
export function cancelDeadline(shift: Pick<Shift, 'clockIn'>): Date {
  return new Date(new Date(shift.clockIn).getTime() - CANCEL_WINDOW_HOURS * 60 * 60 * 1000);
}

export function canCancel(shift: Pick<Shift, 'clockIn'>, now: Date = new Date()): boolean {
  return now.getTime() <= cancelDeadline(shift).getTime();
}

/** "Mon, Oct 12 at 4:00 PM" */
export function cancelDeadlineLabel(shift: Pick<Shift, 'clockIn'>): string {
  const deadline = cancelDeadline(shift);
  const time = deadline.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${formatShortDate(deadline)} at ${time}`;
}

export type CancelResult = 'canceled' | 'too_late';

/**
 * Cancels a booking and releases the shift. The 24-hour rule must also be enforced on the server;
 * this client check is only for the UI. Until the `cancel_shift` database function exists, release
 * builds can't cancel and development builds simulate it locally.
 */
export async function cancelShift(shiftId: string): Promise<CancelResult> {
  if (SIMULATE_SHIFT_CANCEL) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return 'canceled';
  }
  // Not in the generated types yet (the function isn't deployed), so call rpc through a narrow type.
  const client = supabase as unknown as {
    rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
  };
  const { data, error } = await client.rpc('cancel_shift', { p_shift_id: shiftId });
  if (error) throw new ShiftFailure('We couldn’t cancel this shift. Check your connection and try again.');
  return data === 'too_late' ? 'too_late' : 'canceled';
}
