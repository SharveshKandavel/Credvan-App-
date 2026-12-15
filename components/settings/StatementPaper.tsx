import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import { Image } from 'expo-image';

import { colors, fonts } from '@/constants/theme';
import { formatDateMedium } from '@/lib/format';
import { formatCents } from '@/lib/money';
import type { StatementData, StatementRow } from '@/lib/statements';

const logo = require('@/assets/images/credvan-logo-transparent.png');

type StatementPaperProps = {
  data: StatementData;
  /** 1 = the full-size document (Figma 651:232); the viewer shows it at 0.5 (Figma 660:219). */
  scale?: number;
};

// Column weights from the full-size document: date, reference, method, destination, amount, fee, status.
const COLUMNS = [98, 74, 70, 156, 86, 54, 98] as const;
const HEADINGS = ['Requested date', 'Reference', 'Method', 'Destination', 'Cash-out amount', 'Fee', 'Status'] as const;
const RIGHT_ALIGNED = [false, false, false, false, true, true, true] as const;

const STATUS_LABEL = { processing: 'Processing', completed: 'Completed', failed: 'Failed' } as const;
const STATUS_COLOR = {
  processing: colors.docProcessing,
  completed: colors.docCompleted,
  failed: colors.danger,
} as const;

/** A printed cash-out statement. Everything scales from the full-size measurements. */
export function StatementPaper({ data, scale = 1 }: StatementPaperProps) {
  const u = (n: number) => n * scale;
  const text = (size: number, family: string, color: string): TextStyle => ({
    fontFamily: family,
    fontSize: u(size),
    color,
  });
  const money = (cents: number | null) => (cents === null ? '—' : formatCents(cents));
  const banded = scale >= 1;
  const rule = (color: string, weight = 2) => (
    <View style={{ height: Math.max(1, u(weight)), backgroundColor: color }} />
  );

  const infoRow = (label: string, value: string) => (
    <View key={label} style={styles.between}>
      <Text style={text(18, fonts.bold, colors.docLabel)}>{label}</Text>
      <Text style={text(18, fonts.medium, colors.docText)}>{value}</Text>
    </View>
  );
  const heading = (title: string) => (
    <Text style={[text(20, fonts.bold, colors.docHeading), styles.upper]}>{title}</Text>
  );
  const summaryRow = (label: string, value: string, index: number) => (
    <View key={label}>
      <View
        style={[
          styles.between,
          { paddingHorizontal: u(12), paddingVertical: u(10) },
          { backgroundColor: banded && index % 2 === 0 ? colors.docBand : colors.bgSurface },
        ]}
      >
        <Text style={[text(16, fonts.regular, colors.docText), styles.grow]}>{label}</Text>
        <Text style={text(16, fonts.medium, colors.docText)}>{value}</Text>
      </View>
      {rule(index === 2 ? colors.docRule : colors.docRuleLight)}
    </View>
  );
  const cell = (i: number, value: string, style: TextStyle) => (
    <Text
      key={i}
      style={[style, { flex: COLUMNS[i], textAlign: RIGHT_ALIGNED[i] ? 'right' : 'left' }]}
    >
      {value}
    </Text>
  );
  const activityRow = (row: StatementRow, index: number, last: boolean) => (
    <View key={row.reference}>
      <View
        style={[
          styles.tableRow,
          { gap: u(4), paddingHorizontal: u(8), paddingVertical: u(10) },
          { backgroundColor: banded && index % 2 === 0 ? colors.docBand : colors.bgSurface },
        ]}
      >
        {[
          formatDateMedium(row.date),
          row.reference,
          row.method ?? '—',
          row.destination ?? '—',
          money(row.amountCents),
          money(row.feeCents),
        ].map((value, i) =>
          cell(i, value, text(14, i === 4 ? fonts.medium : fonts.regular, colors.docText)),
        )}
        {cell(6, STATUS_LABEL[row.status], text(14, fonts.medium, STATUS_COLOR[row.status]))}
      </View>
      {rule(last ? colors.docRule : colors.docRuleLight)}
    </View>
  );

  const body = (value: string) => <Text style={text(16, fonts.regular, colors.docBody)}>{value}</Text>;

  return (
    <View style={styles.paper}>
      <View style={[styles.center, { rowGap: u(4) }]}>
        {/* The artwork is a wide canvas with the logo in the middle; crop it like Figma does. */}
        <View style={{ width: u(200), height: u(80), overflow: 'hidden' }}>
          <Image
            source={logo}
            contentFit="fill"
            style={{ position: 'absolute', width: '181.82%', height: '312.5%', left: '-40%', top: '-100%' }}
            accessibilityLabel="Credvan"
            accessibilityIgnoresInvertColors
          />
        </View>
        <Text style={[text(24, fonts.bold, colors.docLabel), styles.centerText]}>Cash-out statement</Text>
      </View>
      {rule(colors.docRule)}

      <View style={{ height: u(24) }} />
      <View style={{ rowGap: u(6) }}>
        {infoRow('Statement period:', data.period)}
        {infoRow('Account holder:', data.holder)}
        {infoRow('Customer reference:', data.customerReference)}
        {infoRow('Statement generated:', data.generated)}
      </View>

      <View style={{ height: u(28) }} />
      {heading('Monthly summary')}
      <View style={{ height: u(12) }} />
      <View style={[styles.between, { backgroundColor: colors.docHeading, paddingHorizontal: u(12), paddingVertical: u(10) }]}>
        <Text style={[text(16, fonts.semibold, colors.textInverse), styles.grow]}>Summary</Text>
        <Text style={text(16, fonts.semibold, colors.textInverse)}>Amount</Text>
      </View>
      {summaryRow('Completed cash outs', money(data.completedCents), 0)}
      {summaryRow('Fees charged on completed cash outs', money(data.feesCents), 1)}
      {summaryRow('Pending cash outs', money(data.pendingCents), 2)}

      <View style={{ height: u(28) }} />
      {heading('Cash-out activity')}
      <View style={{ height: u(12) }} />
      <View
        style={[
          styles.tableRow,
          { gap: u(4), paddingHorizontal: u(8), paddingVertical: u(10), backgroundColor: colors.docHeading },
        ]}
      >
        {HEADINGS.map((title, i) => cell(i, title, text(14, fonts.semibold, colors.textInverse)))}
      </View>
      {data.rows.length === 0 ? (
        <View style={{ paddingHorizontal: u(8), paddingVertical: u(10) }}>
          <Text style={text(14, fonts.regular, colors.docBody)}>No cash outs were requested this month.</Text>
        </View>
      ) : (
        data.rows.map((row, i) => activityRow(row, i, i === data.rows.length - 1))
      )}

      <View style={{ height: u(28) }} />
      {heading('About this statement')}
      <View style={{ height: u(10) }} />
      {body('This statement lists cash-out requests made during the statement period. Cash-out amounts and transfer fees are shown separately.')}
      <View style={{ height: u(12) }} />
      {body('Pending transfers are excluded from the completed cash-out total. Transfer statuses reflect the information available when this statement was generated.')}

      <View style={{ height: u(28) }} />
      {heading('Questions or errors')}
      <View style={{ height: u(10) }} />
      {body('If you believe a transfer is incorrect or unauthorized, contact Credvan support promptly. Include the transfer reference, date, amount, and a description of the issue.')}
      <View style={{ height: u(12) }} />
      {body('Do not include your password, verification codes, or full bank or card numbers.')}

      <View style={{ height: u(32) }} />
      {rule(colors.docRule)}
      <View style={{ height: u(16) }} />
    </View>
  );
}

const styles = StyleSheet.create({
  paper: { backgroundColor: colors.bgSurface },
  center: { alignItems: 'center' },
  centerText: { textAlign: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  tableRow: { flexDirection: 'row', alignItems: 'flex-start' },
  grow: { flex: 1 },
  upper: { textTransform: 'uppercase' },
});
