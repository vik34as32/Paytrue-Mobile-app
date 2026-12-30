import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Spacing } from '@/constants/spacing';

interface LoadingSkeletonProps {
  theme: ProfileUiTheme;
}

const LoadingSkeletonComponent = ({ theme }: LoadingSkeletonProps) => {
  const pulse = useSharedValue(0.45);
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
        style={[styles.hero, shimmer, { backgroundColor: theme.primary }]}
      />
      <View style={styles.stats}>
        {[0, 1, 2, 3].map(i => (
          <Animated.View
            key={i}
            style={[styles.stat, shimmer, { backgroundColor: theme.muted }]}
          />
        ))}
      </View>
      {[0, 1, 2].map(i => (
        <Animated.View
          key={i}
          style={[styles.card, shimmer, { backgroundColor: theme.muted }]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, padding: Spacing.lg },
  hero: { height: 220, borderRadius: 20, marginBottom: Spacing.lg },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  stat: { width: '48%', height: 96, borderRadius: 20, flexGrow: 1 },
  card: { height: 160, borderRadius: 20, marginBottom: Spacing.lg },
});

export const LoadingSkeleton = memo(LoadingSkeletonComponent);
