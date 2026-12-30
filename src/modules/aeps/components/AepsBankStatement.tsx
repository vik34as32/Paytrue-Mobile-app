import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { PayTrueWordmark } from '@/components/ReceiptCard/PayTrueWordmark';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { formatINR } from '@/utils/currency';

export interface BankStatementLine {
  date: string;
  narration: string;
  amount: string;
  type: string;
}

interface AepsBankStatementProps {
  bankName: string;
  customerName?: string;
  aadhaarMasked: string;
  mobile?: string;
  availableBalance?: number;
  rrn?: string;
  referenceId?: string;
  generatedAt: string;
  rows: BankStatementLine[];
}

const parseAmount = (value: string): number => {
  const n = Number(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? Math.abs(n) : 0;
};

const isCredit = (type: string) => /CR|CREDIT/.test(String(type).toUpperCase());

const AepsBankStatementComponent = ({
  bankName,
  customerName,
  aadhaarMasked,
  mobile,
  availableBalance,
  rrn,
  referenceId,
  generatedAt,
  rows,
}: AepsBankStatementProps) => (
  <View style={styles.sheet}>
    <LinearGradient
      colors={['#0B1B3A', '#123A7A', '#1D4ED8']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}>
      <Text style={styles.bankLabel}>ACCOUNT STATEMENT</Text>
      <Text style={styles.bankName}>{bankName}</Text>
      <View style={styles.heroMeta}>
        <View style={styles.heroCol}>
          <Text style={styles.heroKicker}>Account holder</Text>
          <Text style={styles.heroValue}>{customerName || 'Customer'}</Text>
        </View>
        <View style={styles.heroCol}>
          <Text style={styles.heroKicker}>Aadhaar</Text>
          <Text style={styles.heroValue}>{aadhaarMasked}</Text>
        </View>
      </View>
      {Number.isFinite(availableBalance) ? (
        <View style={styles.balanceBox}>
          <Text style={styles.balanceLabel}>Available balance</Text>
          <Text style={styles.balanceValue}>
            {formatINR(availableBalance as number)}
          </Text>
        </View>
      ) : null}
    </LinearGradient>

    <View style={styles.tableHead}>
      <Text style={[styles.headCell, styles.colDate]}>Date</Text>
      <Text style={[styles.headCell, styles.colNarr]}>Particulars</Text>
      <Text style={[styles.headCell, styles.colAmt]}>Debit</Text>
      <Text style={[styles.headCell, styles.colAmtRight]}>Credit</Text>
    </View>

    {rows.length ? (
      rows.map((row, index) => {
        const credit = isCredit(row.type);
        const amount = parseAmount(row.amount);
        return (
          <View
            key={`${row.date}-${index}`}
            style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}>
            <Text style={[styles.cell, styles.colDate]}>{row.date || '—'}</Text>
            <Text style={[styles.cell, styles.colNarr]} numberOfLines={2}>
              {row.narration || '—'}
            </Text>
            <Text style={[styles.cellAmt, styles.colAmt, !credit && styles.debit]}>
              {!credit && amount ? formatINR(amount) : '—'}
            </Text>
            <Text
              style={[
                styles.cellAmt,
                styles.colAmtRight,
                credit && styles.credit,
              ]}>
              {credit && amount ? formatINR(amount) : '—'}
            </Text>
          </View>
        );
      })
    ) : (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No transactions found for this account.</Text>
      </View>
    )}

    <View style={styles.footer}>
      <PayTrueWordmark size={16} />
      <Text style={styles.footerLine}>
        Mini statement generated {generatedAt}
      </Text>
      {rrn && rrn !== '—' ? (
        <Text style={styles.footerLine}>RRN · {rrn}</Text>
      ) : null}
      {referenceId && referenceId !== '—' ? (
        <Text style={styles.footerLine}>Ref · {referenceId}</Text>
      ) : null}
      {mobile ? <Text style={styles.footerLine}>Mobile · {mobile}</Text> : null}
      <Text style={styles.disclaimer}>
        This is a computer-generated statement for the last few bank transactions.
        For a full passbook, contact your bank.
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D6DEEA',
    ...Shadow.card,
  },
  hero: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  bankLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: 'rgba(226,236,255,0.8)',
  },
  bankName: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.white,
  },
  heroMeta: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  heroCol: {
    flex: 1,
  },
  heroKicker: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: 'rgba(226,236,255,0.7)',
  },
  heroValue: {
    marginTop: 2,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  balanceBox: {
    marginTop: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  balanceLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: 'rgba(226,236,255,0.75)',
  },
  balanceValue: {
    marginTop: 2,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
  },
  tableHead: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headCell: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: '#475569',
    letterSpacing: 0.3,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },
  tableRowAlt: {
    backgroundColor: '#F8FAFC',
  },
  cell: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.heading,
  },
  cellAmt: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: Colors.body,
    textAlign: 'right',
  },
  colDate: {
    width: 72,
  },
  colNarr: {
    flex: 1,
    paddingHorizontal: 6,
  },
  colAmt: {
    width: 72,
    textAlign: 'right',
  },
  colAmtRight: {
    width: 72,
    textAlign: 'right',
  },
  debit: {
    color: '#B91C1C',
  },
  credit: {
    color: '#047857',
  },
  empty: {
    padding: Spacing.lg,
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
  },
  footer: {
    padding: Spacing.lg,
    backgroundColor: '#F8FAFC',
  },
  footerLine: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.body,
  },
  disclaimer: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: 10,
    lineHeight: 14,
    color: '#94A3B8',
  },
});

export const AepsBankStatement = memo(AepsBankStatementComponent);
