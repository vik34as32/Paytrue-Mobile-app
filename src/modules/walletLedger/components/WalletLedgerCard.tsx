import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { WalletLedgerEntry } from '@/modules/walletLedger/types';
import {
  formatLedgerDateTime,
  formatLedgerINR,
  isLedgerCredit,
  ledgerStatusColor,
  ledgerTypeColor,
} from '@/modules/walletLedger/utils/format';

interface Props {
  item: WalletLedgerEntry;
  onPress: () => void;
}

const Meta = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.metaRow}>
    <Text style={styles.metaLabel}>{label}</Text>
    <Text style={styles.metaValue} numberOfLines={2}>
      {value || '—'}
    </Text>
  </View>
);

const WalletLedgerCardComponent = ({ item, onPress }: Props) => {
  const credit = isLedgerCredit(
    item.transactionType,
    item.amountCr,
    item.amountDr,
  );
  const statusColor = ledgerStatusColor(item.status);
  const typeColor = ledgerTypeColor(item.transactionType);
  const displayAmount =
    item.transactionAmount || item.amountCr || item.amountDr || 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.service} numberOfLines={1}>
            {item.serviceType || item.service || 'Ledger'}
          </Text>
          <Text style={styles.date}>
            {formatLedgerDateTime(item.date, item.time, item.createdAt)}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {item.status || '—'}
          </Text>
        </View>
      </View>

      <View style={styles.amountRow}>
        <Text style={[styles.amount, { color: typeColor }]}>
          {credit ? '+' : '-'}
          {formatLedgerINR(displayAmount)}
        </Text>
        <View style={[styles.typeBadge, { backgroundColor: `${typeColor}14` }]}>
          <Text style={[styles.typeText, { color: typeColor }]}>
            {item.transactionType || '—'}
          </Text>
        </View>
      </View>

      <Text style={styles.desc} numberOfLines={2}>
        {item.description || item.remarks || '—'}
      </Text>

      <View style={styles.divider} />

      <Meta label="Ledger No" value={item.ledgerNo} />
      <Meta label="Reference" value={item.referenceId} />
      <Meta label="Txn ID" value={item.transactionId} />
      <Meta label="Wallet" value={item.walletType} />
      <Meta label="Opening" value={formatLedgerINR(item.openingBalance)} />
      <Meta label="Closing" value={formatLedgerINR(item.closingBalance)} />
      {(item.charge > 0 || item.commission > 0) && (
        <>
          <Meta label="Charge" value={formatLedgerINR(item.charge)} />
          <Meta label="Commission" value={formatLedgerINR(item.commission)} />
        </>
      )}

      <View style={styles.footer}>
        <Text style={styles.walletChip}>{item.walletType || 'MAIN'}</Text>
        <View style={styles.viewRow}>
          <Text style={styles.viewText}>View details</Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={Colors.primary}
          />
        </View>
      </View>
    </Pressable>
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
  pressed: {
    opacity: 0.94,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  service: {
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
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  amountRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  typeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  desc: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: 6,
  },
  metaLabel: {
    width: '34%',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
  },
  metaValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  footer: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  walletChip: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.primary,
    backgroundColor: Colors.helpBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  viewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
});

export const WalletLedgerCard = memo(WalletLedgerCardComponent);
