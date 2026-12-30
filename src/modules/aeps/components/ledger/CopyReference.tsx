import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontSize } from '@/constants/typography';
import { copyToClipboard } from '@/modules/dmt/utils/clipboard';

interface CopyReferenceProps {
  value: string;
}

const CopyReferenceComponent = ({ value }: CopyReferenceProps) => {
  const onCopy = useCallback(async () => {
    if (!value) {
      return;
    }
    try {
      await copyToClipboard(value);
      showToast('Reference copied', 'success');
    } catch {
      showToast('Unable to copy', 'error');
    }
  }, [value]);

  return (
    <View style={styles.row}>
      <Text style={styles.ref} numberOfLines={1} ellipsizeMode="middle">
        {value || '—'}
      </Text>
      <Pressable onPress={onCopy} hitSlop={10} style={styles.copyBtn}>
        <MaterialCommunityIcons
          name="content-copy"
          size={16}
          color={Colors.primary}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  ref: {
    flex: 1,
    fontFamily: 'monospace',
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  copyBtn: {
    padding: 4,
  },
});

export const CopyReference = memo(CopyReferenceComponent);
