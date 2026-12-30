import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { CopyReference } from '@/modules/aeps/components/ledger/CopyReference';
import { ServiceBadge } from '@/modules/aeps/components/ledger/ServiceBadge';
import { StatusBadge } from '@/modules/aeps/components/ledger/StatusBadge';
import type { AepsLedgerItem } from '@/modules/aeps/types/ledger.types';
import { formatINR } from '@/utils/currency';

interface LedgerCardProps {
  item: AepsLedgerItem;
  index: number;
  onPress: () => void;
  compact?: boolean;
}

const isFailed = (status: string) => {
  const s = status.toUpperCase();
  return (
    s.includes('FAIL') ||
    s.includes('DECLIN') ||
    s.includes('ERROR') ||
    s.includes('CANCEL')
  );
};

const isSuccess = (status: string) => {
  const s = status.toUpperCase();
  return s.includes('SUCCESS') || s.includes('COMPLETE') || s === 'PAID';
};

const LedgerCardComponent = ({
  item,
  index,
  onPress,
  compact = false,
}: LedgerCardProps) => {
  const failed = isFailed(item.status);
  const success = isSuccess(item.status);
  const dateLabel = item.date
    ? new Date(item.date).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';
  const title =
    item.customerName ||
    (item.customerMobile ? `+91 ${item.customerMobile}` : 'Customer');

  return (
    <Animated.View entering={FadeInUp.delay(Math.min(index, 8) * 40).duration(280)}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: 'rgba(247,95,12,0.08)' }}
        style={styles.card}>
        <View style={styles.topRow}>
          <ServiceBadge type={item.type} serviceKey={item.serviceKey} />
          <StatusBadge status={item.status} />
        </View>

        <View style={styles.headline}>
          <Text style={styles.amount} numberOfLines={1}>
            {item.amount > 0 ? formatINR(item.amount) : '—'}
          </Text>
          <Text style={styles.date}>{dateLabel}</Text>
        </View>

        <View style={styles.bankRow}>
          <BankLogoBadge bankName={item.bankName} ifsc={item.ifsc} size={28} />
          <View style={styles.bankCopy}>
            <Text style={styles.bankName} numberOfLines={1}>
              {item.bankName || '—'}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {title}
              {item.aadhaarMasked && item.aadhaarMasked !== '—'
                ? ` · ${item.aadhaarMasked}`
                : ''}
            </Text>
          </View>
        </View>

        {item.accountNumber ? (
          <Text style={styles.meta}>A/c {item.accountNumber}</Text>
        ) : null}

        {!compact ? (
          <View style={styles.refRow}>
            <CopyReference value={item.referenceId} />
          </View>
        ) : null}

        {failed && item.responseMessage ? (
          <Text style={styles.failMsg} numberOfLines={compact ? 2 : 3}>
            {item.responseMessage}
          </Text>
        ) : null}

        {success && !compact ? (
          <View style={styles.bottom}>
            {item.creditAmount > 0 ? (
              <View style={styles.amountBlock}>
                <Text style={styles.amountLabel}>Wallet credit</Text>
                <Text style={styles.credit}>{formatINR(item.creditAmount)}</Text>
              </View>
            ) : null}
            {item.walletDebit > 0 ? (
              <View style={styles.amountBlock}>
                <Text style={styles.amountLabel}>Wallet debit</Text>
                <Text style={styles.secondaryAmount}>
                  {formatINR(item.walletDebit)}
                </Text>
              </View>
            ) : null}
            {item.rrn ? (
              <View style={[styles.amountBlock, styles.amountBlockLast]}>
                <Text style={styles.amountLabel}>RRN</Text>
                <Text style={styles.secondaryAmount} numberOfLines={1}>
                  {item.rrn}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...Shadow.soft,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  amount: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: Colors.heading,
  },
  date: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 6,
  },
  bankCopy: { flex: 1, minWidth: 0 },
  bankName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  meta: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  refRow: {
    marginTop: 6,
    marginBottom: 4,
  },
  failMsg: {
    marginTop: 8,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: '#B91C1C',
    lineHeight: 18,
  },
  bottom: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
    flexDirection: 'row',
  },
  amountBlock: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  amountBlockLast: {
    paddingRight: 0,
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  credit: {
    marginTop: 2,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: '#15803D',
  },
  secondaryAmount: {
    marginTop: 2,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
});

export const LedgerCard = memo(LedgerCardComponent);
