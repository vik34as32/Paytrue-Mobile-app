import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { ActivityIndicator } from 'react-native-paper';
import { Radius, Spacing } from '@/constants/spacing';
import type { LegalTheme } from '@/modules/legal/hooks/useLegalTheme';

interface PolicyLoadingProps {
  theme: LegalTheme;
}

const PolicyLoadingComponent = ({ theme }: PolicyLoadingProps) => {
  const pulse = useSharedValue(0.45);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  const shimmer = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ActivityIndicator animating color={theme.primary} size="large" />
      <View style={styles.blocks}>
        {[0, 1, 2].map(item => (
          <Animated.View
            key={item}
            style={[
              styles.block,
              shimmer,
              { backgroundColor: theme.muted },
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  blocks: {
    width: '100%',
    marginTop: Spacing['2xl'],
    gap: Spacing.lg,
  },
  block: {
    height: 72,
    borderRadius: Radius.card,
  },
});

export const PolicyLoading = memo(PolicyLoadingComponent);
