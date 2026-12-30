import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { showToast } from '@/components/common/AppToast';
import { Radius } from '@/constants/spacing';
import { copyToClipboard } from '@/modules/dmt/utils/clipboard';

interface CopyFieldProps {
  value: string;
  label?: string;
  theme: LedgerTheme;
}

const CopyFieldComponent = ({
  value,
  label = 'Value',
  theme,
}: CopyFieldProps) => {
  const tick = useSharedValue(0);
  const display = value?.trim() || '—';
  const canCopy = display !== '—';

  const onCopy = useCallback(async () => {
    if (!canCopy) {
      return;
    }
    try {
      const result = await copyToClipboard(display);
      tick.value = withSequence(
        withTiming(1, { duration: 160 }),
        withTiming(0, { duration: 500 }),
      );
      showToast(
        result === 'copied' ? `${label} copied` : 'Share sheet opened',
        'success',
      );
    } catch {
      showToast('Unable to copy', 'error');
    }
  }, [canCopy, display, label, tick]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + tick.value * 0.25 }],
  }));

  return (
    <Pressable
      onPress={onCopy}
      disabled={!canCopy}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`Copy ${label}`}
      style={[styles.btn, { backgroundColor: theme.muted }]}>
      <Animated.View style={iconStyle}>
        <MaterialCommunityIcons
          name="content-copy"
          size={16}
          color={theme.primary}
        />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  btn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const CopyField = memo(CopyFieldComponent);
