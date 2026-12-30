import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { FontFamily } from '@/constants/typography';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import {
  DETAIL_COLORS,
  getTxnStatusMeta,
  maskAccountNumber,
} from '@/modules/dmt/components/transactionDetail/detailHelpers';
import { formatINR } from '@/utils/currency';

interface StatusCardProps {
  status: string;
  receiverName: string;
  bankName: string;
  accountNumber: string;
  ifsc?: string;
  amount: number;
}

const StatusCardComponent = ({
  status,
  receiverName,
  bankName,
  accountNumber,
  ifsc,
  amount,
}: StatusCardProps) => {
  const meta = getTxnStatusMeta(status);
  const tickScale = useSharedValue(0.2);

  useEffect(() => {
    tickScale.value = withDelay(
      180,
      withSpring(1, { damping: 10, stiffness: 160 }),
    );
  }, [tickScale]);

  const tickStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tickScale.value }],
  }));

  return (
    <Animated.View entering={FadeIn.duration(350)} style={styles.card}>
      <View style={styles.topRow}>
        <BankLogoBadge ifsc={ifsc} bankName={bankName} size={52} />
        <View style={[styles.badge, { backgroundColor: meta.background }]}>
          <Animated.View style={[styles.badgeIcon, tickStyle, { backgroundColor: meta.color }]}>
            <MaterialCommunityIcons
              name={meta.icon as 'check'}
              size={12}
              color={DETAIL_COLORS.card}
            />
          </Animated.View>
          <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
        </View>
      </View>

      <Text style={styles.receiver} numberOfLines={2}>
        {receiverName || 'Beneficiary'}
      </Text>
      <Text style={styles.bank} numberOfLines={1}>
        {bankName || 'Bank'}
      </Text>
      <Text style={styles.account}>{maskAccountNumber(accountNumber)}</Text>

      <Text style={styles.amount}>{formatINR(amount)}</Text>
      <Text style={[styles.message, { color: meta.color }]}>{meta.message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: DETAIL_COLORS.card,
    borderRadius: Radius['3xl'],
    padding: Spacing['2xl'],
    ...Shadow.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  badgeIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    letterSpacing: 0.6,
  },
  receiver: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: DETAIL_COLORS.text,
  },
  bank: {
    marginTop: 6,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: DETAIL_COLORS.secondary,
  },
  account: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: DETAIL_COLORS.secondary,
    letterSpacing: 0.8,
  },
  amount: {
    marginTop: Spacing['2xl'],
    fontFamily: FontFamily.bold,
    fontSize: 36,
    color: DETAIL_COLORS.text,
    letterSpacing: -0.5,
  },
  message: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
  },
});

export const StatusCard = memo(StatusCardComponent);
