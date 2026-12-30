import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface InfoRowProps {
  label: string;
  value?: string;
  icon?: string;
  last?: boolean;
}

const InfoRowComponent = ({
  label,
  value,
  icon,
  last = false,
}: InfoRowProps) => (
  <View style={[styles.row, last && styles.rowLast]}>
    {icon ? (
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons
          name={icon as 'account'}
          size={16}
          color={Colors.primary}
        />
      </View>
    ) : null}
    <View style={styles.copy}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value?.trim() ? value : '—'}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1 },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    marginBottom: 2,
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
});

export const ProfileInfoRow = memo(InfoRowComponent);
