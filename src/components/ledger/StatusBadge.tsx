import React, { memo, useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  isUpiAtmFailed,
  isUpiAtmSuccess,
} from '@/modules/aeps/types/upiAtm.types';

interface StatusBadgeProps {
  status: string;
  theme: LedgerTheme;
  pulse?: boolean;
  size?: 'sm' | 'lg';
}

const StatusBadgeComponent = ({
  status,
  theme,
  pulse = false,
  size = 'lg',
}: StatusBadgeProps) => {
  const scale = useSharedValue(1);
  const success = isUpiAtmSuccess(status);
  const failed = isUpiAtmFailed(status);
  const pending = !success && !failed;

  const colors = success
    ? [theme.success, theme.successDark]
    : failed
      ? ['#F87171', theme.danger]
      : [theme.warning, '#D97706'];

  const icon = success
    ? 'check-circle'
    : failed
      ? 'close-circle'
      : 'clock-outline';

  const label = success
    ? 'SUCCESS'
    : failed
      ? status.toUpperCase() || 'FAILED'
      : status.toUpperCase() || 'PENDING';

  useEffect(() => {
    if (pulse && pending) {
      scale.value = withRepeat(
        withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    } else {
      scale.value = withTiming(1, { duration: 200 });
    }
  }, [pending, pulse, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.badge, size === 'sm' && styles.badgeSm]}>
        <MaterialCommunityIcons
          name={icon as 'check-circle'}
          size={size === 'sm' ? 14 : 18}
          color={theme.white}
        />
        <Text style={[styles.text, size === 'sm' && styles.textSm]}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  badgeSm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  text: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  textSm: {
    fontSize: FontSize.xs,
  },
});

export const StatusBadge = memo(StatusBadgeComponent);
