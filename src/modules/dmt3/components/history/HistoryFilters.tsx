import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FontFamily } from '@/constants/typography';
import { Radius, Spacing } from '@/constants/spacing';
import type { Dmt3HistoryStatusFilter as DmtHistoryStatusFilter } from '@/modules/dmt3/hooks/useDmt3Transactions';

interface HistoryFiltersProps {
  value: DmtHistoryStatusFilter;
  onChange: (value: DmtHistoryStatusFilter) => void;
}

const OPTIONS: Array<{ key: DmtHistoryStatusFilter; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'SUCCESS', label: 'Success' },
  { key: 'FAILED', label: 'Failed' },
  { key: 'PENDING', label: 'Pending' },
];

const HistoryFiltersComponent = ({ value, onChange }: HistoryFiltersProps) => (
  <View style={styles.row}>
    {OPTIONS.map(option => {
      const active = option.key === value;
      return (
        <Pressable
          key={option.key}
          onPress={() => onChange(option.key)}
          style={[styles.chip, active && styles.chipActive]}>
          <Text style={[styles.label, active && styles.labelActive]}>
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: '#F75F0C',
    borderColor: '#F75F0C',
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: '#6B7280',
  },
  labelActive: {
    color: '#FFFFFF',
  },
});

export const HistoryFilters = memo(HistoryFiltersComponent);
