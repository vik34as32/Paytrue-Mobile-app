import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { StatusBadge } from '@/modules/aeps/components/upiatm/StatusBadge';

export interface TransactionReceiptRow {
  label: string;
  value: string;
  emphasize?: boolean;
}

interface TransactionReceiptProps {
  title?: string;
  status: string;
  statusLabel?: string;
  rows: TransactionReceiptRow[];
}

const TransactionReceiptComponent = ({
  title = 'Transaction Receipt',
  status,
  statusLabel,
  rows,
}: TransactionReceiptProps) => (
  <View style={styles.card}>
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      <StatusBadge status={status} label={statusLabel} />
    </View>
    {rows.map((row, index) => (
      <View
        key={`${row.label}-${index}`}
        style={[styles.row, index === rows.length - 1 && styles.rowLast]}>
        <Text style={styles.label}>{row.label}</Text>
        <Text
          style={[styles.value, row.emphasize && styles.valueEmphasize]}
          numberOfLines={2}>
          {row.value}
        </Text>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.aepsNavy,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  label: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  value: {
    flex: 1.2,
    textAlign: 'right',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  valueEmphasize: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: Colors.aepsNavy,
  },
});

export const TransactionReceipt = memo(TransactionReceiptComponent);
