import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Radius, Spacing } from '@/constants/spacing';

interface LedgerDetailSkeletonProps {
  theme: LedgerTheme;
}

const LedgerDetailSkeletonComponent = ({ theme }: LedgerDetailSkeletonProps) => {
  const pulse = useSharedValue(0.4);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  const shimmer = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Animated.View
        style={[styles.block, styles.hero, shimmer, { backgroundColor: theme.muted }]}
      />
      {[0, 1, 2].map(i => (
        <Animated.View
          key={i}
          style={[styles.block, styles.card, shimmer, { backgroundColor: theme.muted }]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: Spacing.lg,
  },
  block: {
    borderRadius: Radius.card,
  },
  hero: {
    height: 210,
    marginBottom: Spacing.lg,
    borderRadius: 20,
  },
  card: {
    height: 140,
    marginBottom: Spacing.lg,
    borderRadius: 20,
  },
});

export const LedgerDetailSkeleton = memo(LedgerDetailSkeletonComponent);
