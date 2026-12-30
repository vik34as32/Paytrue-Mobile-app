import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { showToast } from '@/components/common/AppToast';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { copyToClipboard } from '@/modules/dmt/utils/clipboard';

export interface ProfileInfoRowData {
  id: string;
  icon: string;
  label: string;
  value: string;
  copyable?: boolean;
}

interface InfoRowProps {
  item: ProfileInfoRowData;
  theme: ProfileUiTheme;
  last?: boolean;
}

const InfoRowComponent = ({ item, theme, last }: InfoRowProps) => {
  const display = item.value?.trim() ? item.value.trim() : '—';
  const canCopy = Boolean(item.copyable && display !== '—');

  const onCopy = useCallback(async () => {
    if (!canCopy) {
      return;
    }
    try {
      const result = await copyToClipboard(display);
      showToast(
        result === 'copied' ? `${item.label} copied` : 'Share sheet opened',
        'success',
      );
    } catch {
      showToast('Unable to copy', 'error');
    }
  }, [canCopy, display, item.label]);

  return (
    <Pressable
      onPress={canCopy ? onCopy : undefined}
      style={[
        styles.row,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.border,
        },
      ]}>
      <View style={[styles.icon, { backgroundColor: theme.muted }]}>
        <MaterialCommunityIcons
          name={item.icon as 'account'}
          size={16}
          color={theme.primary}
        />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.label, { color: theme.body }]}>{item.label}</Text>
        <Text style={[styles.value, { color: theme.heading }]} numberOfLines={3}>
          {display}
        </Text>
      </View>
      {canCopy ? (
        <MaterialCommunityIcons
          name="content-copy"
          size={16}
          color={theme.body}
        />
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1, marginRight: Spacing.sm },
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
});

export const InfoRow = memo(InfoRowComponent);
