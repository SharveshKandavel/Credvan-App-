/** Display formatting for dates and times. Money lives in lib/money.ts. */

const DAY = { weekday: 'short', month: 'short', day: 'numeric' } as const;
const TIME = { hour: 'numeric', minute: '2-digit' } as const;

/** "Mon, Oct 5" */
export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', DAY);
}

/** "4:00–10:00 PM". When both times share AM/PM it appears once, as in Figma. */
export function formatTimeRange(clockIn: string, clockOut: string): string {
  const startText = new Date(clockIn).toLocaleTimeString('en-US', TIME);
  const endText = new Date(clockOut).toLocaleTimeString('en-US', TIME);
  const [startClock = '', startPeriod = ''] = startText.split(' ');
  const [, endPeriod = ''] = endText.split(' ');
  const from = startPeriod === endPeriod ? startClock : startText;
  return `${from}–${endText}`;
}

/** "Sat, Sep 26 • 4:00–10:00 PM" */
export function formatShiftWindow(clockIn: string, clockOut: string): string {
  return `${formatShortDate(new Date(clockIn))} • ${formatTimeRange(clockIn, clockOut)}`;
}

/** "Wednesday, October 7, 2026" */
export function formatLongDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

/** "Wednesday, October 7" */
export function formatDayHeading(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

/** "October 2026" */
export function formatMonthTitle(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/** "October 7" */
export function formatMonthDay(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

/** "Oct 8, 2026" */
export function formatDateMedium(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Adds business days (Mon–Fri) to a date; bank holidays are not considered. */
export function addBusinessDays(from: Date, days: number): Date {
  const result = new Date(from);
  let remaining = days;
  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return result;
}
