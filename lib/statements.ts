import type { CashOutEntry, CashOutStatus } from '@/lib/activity';
import { SAMPLE_DATA } from '@/lib/constants';
import { formatDateMedium } from '@/lib/format';
import { formatCents } from '@/lib/money';

export type Statement = {
  /** "2026-09" — also the route parameter for the statement screen. */
  id: string;
  /** Last day of the statement month. */
  periodEnd: Date;
};

/**
 * Monthly statements, newest first: the last day of each of the previous `count` months.
 * Statements aren't generated server-side yet, so the list is derived from the calendar.
 */
export function listStatements(count = 9, now: Date = new Date()): Statement[] {
  return Array.from({ length: count }, (_, i) => {
    const periodEnd = new Date(now.getFullYear(), now.getMonth() - i, 0);
    const month = (periodEnd.getMonth() + 1).toString().padStart(2, '0');
    return { id: `${periodEnd.getFullYear()}-${month}`, periodEnd };
  });
}

/** "Sep 30, 2026" */
export const statementLabel = (s: Statement): string => formatDateMedium(s.periodEnd);

/** "September 2026" for a statement id like "2026-09". */
export function statementMonthTitle(id: string): string {
  const [y = 0, m = 1] = id.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export type StatementRow = {
  date: Date;
  reference: string;
  /** Not recorded on advance requests yet, so null shows as "—". */
  method: string | null;
  destination: string | null;
  amountCents: number;
  feeCents: number | null;
  status: CashOutStatus;
};

export type StatementData = {
  id: string;
  /** "September 2026" */
  title: string;
  /** "September 1–30, 2026" */
  period: string;
  holder: string;
  /** Stable placeholder until the server issues customer references. */
  customerReference: string;
  /** First day of the next month. */
  generated: string;
  completedCents: number;
  /** null when a completed cash-out has no recorded fee. */
  feesCents: number | null;
  pendingCents: number;
  rows: StatementRow[];
};

const monthOf = (id: string): { year: number; monthIndex: number } => {
  const [y = 0, m = 1] = id.split('-').map(Number);
  return { year: y, monthIndex: m - 1 };
};

/** Figma's September 2026 sample (Document viewer 612:416), development builds only. */
const SAMPLE_ROWS: StatementRow[] = [
  { date: new Date(2026, 8, 5), reference: 'CV-1001', method: 'Standard', destination: 'Example Bank •••• 1234', amountCents: 15000, feeCents: 0, status: 'completed' },
  { date: new Date(2026, 8, 18), reference: 'CV-1002', method: 'Express', destination: 'Visa •••• 4242', amountCents: 10000, feeCents: 599, status: 'completed' },
  { date: new Date(2026, 8, 28), reference: 'CV-1003', method: 'Standard', destination: 'Example Bank •••• 1234', amountCents: 7500, feeCents: 0, status: 'processing' },
];

/** A stable "CV-00018472"-style reference derived from the account id. */
export function customerReference(profileId: string): string {
  const n = parseInt(profileId.replace(/-/g, '').slice(0, 8), 16) % 100_000_000;
  return `CV-${n.toString().padStart(8, '0')}`;
}

/** Builds one month's statement from the user's cash-outs (newest-first input, any month). */
export function buildStatement(
  id: string,
  cashOuts: readonly CashOutEntry[],
  holder: string,
  profileId: string,
): StatementData {
  const { year, monthIndex } = monthOf(id);
  const first = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();

  let rows: StatementRow[] = cashOuts
    .filter((c) => {
      const d = new Date(c.at);
      return d.getFullYear() === year && d.getMonth() === monthIndex;
    })
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((c, i) => ({
      date: new Date(c.at),
      reference: `CV-${1001 + i}`,
      method: null,
      destination: null,
      amountCents: c.amountCents,
      feeCents: null,
      status: c.status,
    }));
  if (rows.length === 0 && SAMPLE_DATA && id === '2026-09') rows = SAMPLE_ROWS;

  const completed = rows.filter((r) => r.status === 'completed');
  const feesKnown = completed.every((r) => r.feeCents !== null);
  const monthName = first.toLocaleDateString('en-US', { month: 'long' });

  return {
    id,
    title: statementMonthTitle(id),
    period: `${monthName} 1–${lastDay}, ${year}`,
    holder,
    customerReference: customerReference(profileId),
    generated: new Date(year, monthIndex + 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    completedCents: completed.reduce((sum, r) => sum + r.amountCents, 0),
    feesCents: feesKnown ? completed.reduce((sum, r) => sum + (r.feeCents ?? 0), 0) : null,
    pendingCents: rows.filter((r) => r.status === 'processing').reduce((sum, r) => sum + r.amountCents, 0),
    rows,
  };
}

/** Plain-text version for the system share sheet (a PDF export comes later). */
export function statementAsText(s: StatementData): string {
  const money = (c: number | null) => (c === null ? '—' : formatCents(c));
  const lines = [
    `Credvan cash-out statement — ${s.title}`,
    `Statement period: ${s.period}`,
    `Account holder: ${s.holder}`,
    `Customer reference: ${s.customerReference}`,
    `Statement generated: ${s.generated}`,
    '',
    `Completed cash outs: ${money(s.completedCents)}`,
    `Fees charged on completed cash outs: ${money(s.feesCents)}`,
    `Pending cash outs: ${money(s.pendingCents)}`,
    '',
    ...s.rows.map(
      (r) =>
        `${formatDateMedium(r.date)} · ${r.reference} · ${r.method ?? '—'} · ${r.destination ?? '—'} · ${money(r.amountCents)} · fee ${money(r.feeCents)} · ${r.status}`,
    ),
  ];
  return lines.join('\n');
}
