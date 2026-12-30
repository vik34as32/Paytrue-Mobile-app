import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { CommissionTransferHistoryItem } from '@/modules/commissionWallet/types';
import { formatDateTime, formatINR } from '@/modules/commissionWallet/utils/format';

interface Props {
  item: CommissionTransferHistoryItem;
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value} numberOfLines={2}>
      {value}
    </Text>
  </View>
);

const TransferHistoryCardComponent = ({ item }: Props) => (
  <View style={styles.card}>
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Text style={styles.txnId} numberOfLines={1}>
          {item.transactionId}
        </Text>
        <Text style={styles.date}>{formatDateTime(item.date)}</Text>
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.status || 'SUCCESS'}</Text>
      </View>
    </View>

    <Text style={styles.amount}>{formatINR(item.amount)}</Text>
    <Text style={styles.amountHint}>Transferred Amount</Text>

    <View style={styles.divider} />
    <Row
      label="Reference Number"
      value={item.referenceNumber || item.transactionId || '—'}
    />
    <Row
      label="Opening Commission"
      value={formatINR(item.openingCommissionWallet)}
    />
    <Row
      label="Closing Commission"
      value={formatINR(item.closingCommissionWallet)}
    />
    <Row label="Opening Main Wallet" value={formatINR(item.openingMainWallet)} />
    <Row label="Closing Main Wallet" value={formatINR(item.closingMainWallet)} />
    <Row label="Narration" value={item.narration || '—'} />
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  txnId: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  date: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.helpBg,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
  amount: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
  },
  amountHint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  label: {
    width: '48%',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
  },
  value: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
});

export const TransferHistoryCard = memo(TransferHistoryCardComponent);
