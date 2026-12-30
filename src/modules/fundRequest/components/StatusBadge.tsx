import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { FundRequestStatus } from '@/modules/fundRequest/types';

interface StatusBadgeProps {
  status: FundRequestStatus;
}

const StatusBadgeComponent = ({ status }: StatusBadgeProps) => {
  const tone = useMemo(() => {
    const upper = String(status || '').toUpperCase();
    if (upper.includes('APPROVE')) {
      return {
        bg: '#ECFDF5',
        text: Colors.successDark,
        label: 'APPROVED',
      };
    }
    if (upper.includes('REJECT')) {
      return {
        bg: '#FEF2F2',
        text: Colors.danger,
        label: 'REJECTED',
      };
    }
    if (upper.includes('CANCEL')) {
      return {
        bg: '#F1F5F9',
        text: '#64748B',
        label: 'CANCELLED',
      };
    }
    return {
      bg: '#FFF7ED',
      text: Colors.primary,
      label: 'PENDING',
    };
  }, [status]);

  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      <View style={[styles.dot, { backgroundColor: tone.text }]} />
      <Text style={[styles.text, { color: tone.text }]}>{tone.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    letterSpacing: 0.4,
  },
});

export const StatusBadge = memo(StatusBadgeComponent);
