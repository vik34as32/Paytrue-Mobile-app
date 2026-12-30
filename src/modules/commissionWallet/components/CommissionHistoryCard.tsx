import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { CommissionHistoryItem } from '@/modules/commissionWallet/types';
import { formatDateTime, formatINR } from '@/modules/commissionWallet/utils/format';

interface Props {
  item: CommissionHistoryItem;
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value} numberOfLines={2}>
      {value}
    </Text>
  </View>
);

const CommissionHistoryCardComponent = ({ item }: Props) => {
  const isCredit =
    String(item.type).toUpperCase().includes('CRED') ||
    String(item.type).toUpperCase() === 'CR';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View
          style={[
            styles.indicator,
            { backgroundColor: isCredit ? Colors.successDark : Colors.danger },
          ]}
        />
        <View style={styles.headerLeft}>
          <Text style={styles.txnId} numberOfLines={1}>
            {item.referenceNumber || item.transactionId}
          </Text>
          <Text style={styles.date}>{formatDateTime(item.date)}</Text>
        </View>
        <View style={styles.badges}>
          {item.txnType ? (
            <View style={styles.txnTypeBadge}>
              <Text style={styles.txnTypeText}>{item.txnType}</Text>
            </View>
          ) : null}
          <View
            style={[
              styles.badge,
              { backgroundColor: isCredit ? '#ECFDF5' : '#FEF2F2' },
            ]}>
            <Text
              style={[
                styles.badgeText,
                { color: isCredit ? Colors.successDark : Colors.danger },
              ]}>
              {isCredit ? 'CREDIT' : 'DEBIT'}
            </Text>
          </View>
        </View>
      </View>

      <Text
        style={[
          styles.amount,
          { color: isCredit ? Colors.successDark : Colors.danger },
        ]}>
        {isCredit ? '+' : '-'}
        {formatINR(item.amount)}
      </Text>

      <View style={styles.divider} />
      <Row label="Opening Balance" value={formatINR(item.openingBalance)} />
      <Row label="Closing Balance" value={formatINR(item.closingBalance)} />
      <Row
        label="Reference"
        value={item.referenceNumber || item.transactionId || '—'}
      />
      <Row label="Transaction ID" value={item.transactionId || '—'} />
      {item.serviceId ? (
        <Row label="Service ID" value={item.serviceId} />
      ) : null}
      <Row label="Narration" value={item.narration || '—'} />
    </View>
  );
};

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
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  indicator: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 2,
    minHeight: 36,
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
  badges: {
    alignItems: 'flex-end',
    gap: 6,
  },
  txnTypeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    backgroundColor: Colors.softBlue,
  },
  txnTypeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: Colors.primary,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  amount: {
    marginTop: Spacing.md,
    marginLeft: Spacing.md,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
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
    width: '40%',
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

export const CommissionHistoryCard = memo(CommissionHistoryCardComponent);
