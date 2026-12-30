import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { FontFamily } from '@/constants/typography';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { StatusChip } from '@/modules/dmt/components/history/StatusChip';
import { resolveTxnVisualStatus } from '@/modules/dmt/components/transactionDetail/detailHelpers';
import type { Dmt3TransactionItem } from '@/modules/dmt3/types';
import { formatINR } from '@/utils/currency';

const HISTORY_COLORS = {
  text: '#111827',
  secondary: '#6B7280',
  card: '#FFFFFF',
  border: '#E5E7EB',
  danger: '#DC2626',
  charge: '#B45309',
  commission: '#047857',
} as const;

interface DmtTransactionCardProps {
  item: Dmt3TransactionItem;
  onPress: (item: Dmt3TransactionItem) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const formatHistoryDate = (value?: string): string => {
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

const formatHistoryTime = (value?: string): string => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const DmtTransactionCardComponent = ({
  item,
  onPress,
}: DmtTransactionCardProps) => {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const visual = resolveTxnVisualStatus(item.status);
  const showProviderMessage =
    visual === 'FAILED' && Boolean(item.providerMessage || item.remarks);
  const utr = item.utr || item.bankRef || item.transactionId;
  const time = formatHistoryTime(item.createdAt);
  const debited = item.debitAmount || item.amount + (item.charges || 0);

  return (
    <AnimatedPressable
      onPress={() => onPress(item)}
      onPressIn={() => {
        scale.value = withSpring(0.985, { damping: 18, stiffness: 260 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 18, stiffness: 260 });
      }}
      style={[styles.card, animatedStyle]}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <Text style={styles.name} numberOfLines={1}>
            {(item.beneficiaryName || 'Beneficiary').toUpperCase()}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {(item.transferMode || 'IMPS').toUpperCase()}
            {' • '}
            {formatHistoryDate(item.createdAt)}
            {time ? ` • ${time}` : ''}
          </Text>
          {item.bankName ? (
            <Text style={styles.bank} numberOfLines={1}>
              {item.bankName}
              {item.beneficiaryAccount ? ` • ${item.beneficiaryAccount}` : ''}
            </Text>
          ) : null}
        </View>
        <View style={styles.right}>
          <Text style={styles.amount}>{formatINR(item.amount)}</Text>
          <View style={styles.chipWrap}>
            <StatusChip status={item.status} />
          </View>
        </View>
      </View>

      <View style={styles.moneyRow}>
        <View style={styles.moneyCell}>
          <Text style={styles.moneyLabel}>Charges</Text>
          <Text style={[styles.moneyValue, styles.chargeValue]}>
            {formatINR(item.charges || 0)}
          </Text>
        </View>
        <View style={styles.moneyCell}>
          <Text style={styles.moneyLabel}>Commission</Text>
          <Text style={[styles.moneyValue, styles.commissionValue]}>
            {formatINR(item.commission || 0)}
          </Text>
        </View>
        <View style={styles.moneyCell}>
          <Text style={styles.moneyLabel}>Debited</Text>
          <Text style={styles.moneyValue}>{formatINR(debited)}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.refLabel}>Reference</Text>
      <Text style={styles.refValue} numberOfLines={1} ellipsizeMode="middle">
        {item.reference || item.orderId || '—'}
      </Text>

      {utr ? (
        <>
          <Text style={[styles.refLabel, styles.utrLabel]}>UTR / Bank Ref</Text>
          <Text style={styles.refValue} numberOfLines={1} ellipsizeMode="middle">
            {utr}
          </Text>
        </>
      ) : null}

      {showProviderMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {item.providerMessage || item.remarks}
          </Text>
        </View>
      ) : null}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: HISTORY_COLORS.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: Spacing.md,
    ...Shadow.soft,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  left: {
    flex: 1,
    minWidth: 0,
  },
  right: {
    alignItems: 'flex-end',
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: HISTORY_COLORS.text,
    letterSpacing: 0.2,
  },
  meta: {
    marginTop: 6,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: HISTORY_COLORS.secondary,
  },
  bank: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: HISTORY_COLORS.secondary,
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: HISTORY_COLORS.text,
  },
  chipWrap: {
    marginTop: 8,
  },
  moneyRow: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  moneyCell: {
    flex: 1,
    alignItems: 'center',
  },
  moneyLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: HISTORY_COLORS.secondary,
    marginBottom: 4,
  },
  moneyValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: HISTORY_COLORS.text,
  },
  chargeValue: {
    color: HISTORY_COLORS.charge,
  },
  commissionValue: {
    color: HISTORY_COLORS.commission,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: HISTORY_COLORS.border,
    marginVertical: Spacing.md,
  },
  refLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: HISTORY_COLORS.secondary,
    marginBottom: 4,
  },
  utrLabel: {
    marginTop: Spacing.sm,
  },
  refValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: HISTORY_COLORS.text,
  },
  errorBox: {
    marginTop: Spacing.md,
    backgroundColor: '#FEF2F2',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: HISTORY_COLORS.danger,
    lineHeight: 18,
  },
});

export const DmtTransactionCard = memo(DmtTransactionCardComponent);
