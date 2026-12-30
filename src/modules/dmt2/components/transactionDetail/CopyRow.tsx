import React, { memo, useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { FontFamily } from '@/constants/typography';
import { Spacing } from '@/constants/spacing';
import { DETAIL_COLORS } from '@/modules/dmt/components/transactionDetail/detailHelpers';
import { copyToClipboard } from '@/modules/dmt/utils/clipboard';

interface CopyRowProps {
  icon: string;
  label: string;
  value: string;
  copyable?: boolean;
  last?: boolean;
  emphasize?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const CopyRowComponent = ({
  icon,
  label,
  value,
  copyable = false,
  last = false,
  emphasize = false,
}: CopyRowProps) => {
  const scale = useSharedValue(1);
  const display = value?.trim() ? value.trim() : '—';
  const canCopy = copyable && display !== '—';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onCopy = useCallback(async () => {
    if (!canCopy) {
      return;
    }
    try {
      const result = await copyToClipboard(display);
      showToast(
        result === 'copied'
          ? `${label.replace(/\s+Number$/i, '')} Copied`
          : 'Share sheet opened',
        'success',
      );
    } catch {
      showToast('Unable to copy', 'error');
    }
  }, [canCopy, display, label]);

  return (
    <AnimatedPressable
      style={[styles.row, !last && styles.divider, animatedStyle]}
      onPressIn={() => {
        scale.value = withSpring(0.985, { damping: 18, stiffness: 280 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 18, stiffness: 280 });
      }}
      onLongPress={canCopy ? onCopy : undefined}
      delayLongPress={280}
      onPress={canCopy ? onCopy : undefined}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons
          name={icon as 'content-copy'}
          size={18}
          color={DETAIL_COLORS.primary}
        />
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        <Text
          style={[styles.value, emphasize && styles.valueEmphasize]}
          numberOfLines={2}
          ellipsizeMode="middle">
          {display}
        </Text>
      </View>
      {canCopy ? (
        <Pressable
          hitSlop={10}
          onPress={onCopy}
          style={styles.copyBtn}
          accessibilityLabel={`Copy ${label}`}>
          <MaterialCommunityIcons
            name="content-copy"
            size={18}
            color={DETAIL_COLORS.secondary}
          />
        </Pressable>
      ) : (
        <View style={styles.copyBtnSpacer} />
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: DETAIL_COLORS.border,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFF4ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: DETAIL_COLORS.secondary,
    marginBottom: 4,
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: DETAIL_COLORS.text,
    lineHeight: 22,
  },
  valueEmphasize: {
    fontFamily: FontFamily.bold,
    color: DETAIL_COLORS.primary,
  },
  copyBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyBtnSpacer: {
    width: 36,
  },
});

export const CopyRow = memo(CopyRowComponent);
