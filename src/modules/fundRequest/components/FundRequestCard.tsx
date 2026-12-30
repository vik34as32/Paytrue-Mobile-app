import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { StatusBadge } from '@/modules/fundRequest/components/StatusBadge';
import type { FundRequestItem } from '@/modules/fundRequest/types';

interface FundRequestCardProps {
  item: FundRequestItem;
  onPress: () => void;
}

const formatAmount = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: string) => {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const Row = ({ label, value }: { label: string; value?: string }) => {
  if (!value) {
    return null;
  }
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
};

const FundRequestCardComponent = ({ item, onPress }: FundRequestCardProps) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <BankLogoBadge
          ifsc={item.ifsc}
          bankName={item.bankName}
          size={40}
        />
        <View style={styles.headerText}>
          <Text style={styles.ref} numberOfLines={1}>
            {item.reference || item.referenceNumber || item.id}
          </Text>
          <Text style={styles.bank} numberOfLines={1}>
            {item.bankName || 'Company Account'}
          </Text>
        </View>
      </View>
      <StatusBadge status={item.status} />
    </View>

    <View style={styles.amountRow}>
      <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
      <MaterialCommunityIcons
        name="chevron-right"
        size={22}
        color={Colors.tabInactive}
      />
    </View>

    <View style={styles.divider} />

    <Row label="Payment Mode" value={item.paymentMode} />
    <Row label="Deposit Date" value={formatDate(item.depositDate)} />
    <Row label="Request Date" value={formatDate(item.createdAt)} />
    <Row label="Account Holder" value={item.accountHolderName} />
    <Row label="Account Number" value={item.accountNumber} />
    <Row label="UTR" value={item.utr || item.referenceNumber} />
    <Row label="Remarks" value={item.remarks} />
    <Row label="Admin Remarks" value={item.adminRemarks} />
    <Row label="Requester" value={item.requester?.name} />
    <Row
      label="Approver"
      value={item.approver?.name || item.approvedBy || undefined}
    />
  </Pressable>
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
  pressed: {
    opacity: 0.94,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  headerText: {
    flex: 1,
  },
  ref: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  bank: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginTop: 2,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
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
  rowLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
    width: '38%',
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
});

export const FundRequestCard = memo(FundRequestCardComponent);
