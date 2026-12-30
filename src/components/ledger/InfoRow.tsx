import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { CopyField } from '@/components/ledger/CopyField';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
  theme: LedgerTheme;
  copyable?: boolean;
  emphasize?: boolean;
  valueColor?: string;
  last?: boolean;
}

const InfoRowComponent = ({
  icon,
  label,
  value,
  theme,
  copyable = false,
  emphasize = false,
  valueColor,
  last = false,
}: InfoRowProps) => {
  const display = value?.trim() ? value.trim() : '—';
  const canCopy = copyable && display !== '—';

  return (
    <View
      style={[
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.border },
      ]}>
      <View style={[styles.iconWrap, { backgroundColor: theme.primarySoft }]}>
        <MaterialCommunityIcons
          name={icon as 'information'}
          size={16}
          color={theme.primary}
        />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.label, { color: theme.body }]}>{label}</Text>
        <Text
          style={[
            styles.value,
            { color: valueColor || theme.heading },
            emphasize && styles.emphasize,
          ]}
          numberOfLines={2}
          ellipsizeMode="middle">
          {display}
        </Text>
      </View>
      {canCopy ? <CopyField value={display} label={label} theme={theme} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1, minWidth: 0, marginRight: Spacing.sm },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginBottom: 2,
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    lineHeight: 20,
  },
  emphasize: {
    fontFamily: FontFamily.bold,
  },
});

export const InfoRow = memo(InfoRowComponent);
