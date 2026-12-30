import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { upiAtmStatusTone } from '@/modules/aeps/utils/upiAtmStatus';

interface StatusBadgeProps {
  status: string;
  label?: string;
}

const StatusBadgeComponent = ({ status, label }: StatusBadgeProps) => {
  const tone = upiAtmStatusTone(status);
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: tone.bg, borderColor: tone.border },
      ]}>
      <MaterialCommunityIcons name={tone.icon} size={14} color={tone.color} />
      <Text style={[styles.text, { color: tone.color }]}>
        {label || tone.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  text: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
});

export const StatusBadge = memo(StatusBadgeComponent);
