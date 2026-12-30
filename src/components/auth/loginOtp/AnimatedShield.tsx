import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';

interface AnimatedShieldProps {
  success?: boolean;
  locked?: boolean;
  size?: number;
}

const AnimatedShieldComponent = ({
  success,
  locked,
  size = 88,
}: AnimatedShieldProps) => {
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (success) {
      scale.value = withSequence(
        withTiming(1.15, { duration: 220 }),
        withTiming(1, { duration: 220 }),
      );
      return;
    }
    if (locked) {
      rotate.value = withSequence(
        withTiming(-6, { duration: 80 }),
        withTiming(6, { duration: 80 }),
        withTiming(-4, { duration: 80 }),
        withTiming(0, { duration: 80 }),
      );
      return;
    }
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, {
          duration: 900,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [locked, rotate, scale, success]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  const icon = locked ? 'lock' : success ? 'shield-check' : 'shield-lock';
  const color = locked
    ? Colors.danger
    : success
      ? Colors.success
      : Colors.primary;

  return (
    <Animated.View style={[styles.wrap, { width: size, height: size }, style]}>
      <View style={[styles.glow, { backgroundColor: `${color}22` }]} />
      <MaterialCommunityIcons name={icon} size={size * 0.55} color={color} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    ...StyleSheet.absoluteFill,
    borderRadius: 999,
  },
});

export const AnimatedShield = memo(AnimatedShieldComponent);
