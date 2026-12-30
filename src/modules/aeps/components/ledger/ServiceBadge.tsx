import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsLedgerServiceFilter } from '@/modules/aeps/types/ledger.types';
import { normalizeServiceKey } from '@/modules/aeps/utils/mapAepsLedger';

interface ServiceBadgeProps {
  type: string;
  serviceKey?: AepsLedgerServiceFilter | 'UNKNOWN';
}

const META: Record<
  string,
  { label: string; bg: string; color: string; border: string }
> = {
  CASH_WITHDRAWAL: {
    label: 'Cash Withdrawal',
    bg: '#DBEAFE',
    color: '#1D4ED8',
    border: '#93C5FD',
  },
  CASH_DEPOSIT: {
    label: 'Cash Deposit',
    bg: '#DCFCE7',
    color: '#15803D',
    border: '#86EFAC',
  },
  BALANCE_ENQUIRY: {
    label: 'Balance Enquiry',
    bg: '#F3E8FF',
    color: '#7C3AED',
    border: '#D8B4FE',
  },
  MINI_STATEMENT: {
    label: 'Mini Statement',
    bg: '#FFEDD5',
    color: '#C2410C',
    border: '#FDBA74',
  },
  AADHAAR_PAY: {
    label: 'Aadhaar Pay',
    bg: '#E0E7FF',
    color: '#4338CA',
    border: '#A5B4FC',
  },
  UNKNOWN: {
    label: 'AEPS',
    bg: '#F1F5F9',
    color: '#475569',
    border: '#E2E8F0',
  },
};

const ServiceBadgeComponent = ({ type, serviceKey }: ServiceBadgeProps) => {
  const key = serviceKey || normalizeServiceKey(type);
  const meta = useMemo(() => META[key] || META.UNKNOWN, [key]);

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: meta.bg, borderColor: meta.border },
      ]}>
      <Text style={[styles.text, { color: meta.color }]} numberOfLines={1}>
        {meta.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    maxWidth: '70%',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderWidth: 1,
  },
  text: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
});

export const ServiceBadge = memo(ServiceBadgeComponent);
