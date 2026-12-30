import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface StatusBadgeProps {
  status: string;
}

const toneFor = (status: string) => {
  const s = status.toUpperCase();
  if (s.includes('SUCCESS') || s.includes('COMPLETE') || s === 'PAID') {
    return { label: 'SUCCESS', bg: '#DCFCE7', color: '#15803D', border: '#86EFAC' };
  }
  if (s.includes('FAIL') || s.includes('DECLIN') || s.includes('ERROR') || s.includes('CANCEL')) {
    return { label: 'FAILED', bg: '#FEE2E2', color: '#DC2626', border: '#FECACA' };
  }
  if (s.includes('INITIAT')) {
    return { label: 'INITIATED', bg: '#DBEAFE', color: '#1D4ED8', border: '#93C5FD' };
  }
  return { label: s || 'PENDING', bg: '#FFEDD5', color: '#C2410C', border: '#FDBA74' };
};

const StatusBadgeComponent = ({ status }: StatusBadgeProps) => {
  const tone = useMemo(() => toneFor(status), [status]);
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: tone.bg, borderColor: tone.border },
      ]}>
      <Text style={[styles.text, { color: tone.color }]}>{tone.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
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

export const StatusBadge = memo(StatusBadgeComponent);
