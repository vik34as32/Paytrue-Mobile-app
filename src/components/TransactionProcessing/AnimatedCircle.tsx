import React, { memo, useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { Colors } from '@/constants/colors';
import { MovingDots } from '@/components/TransactionProcessing/MovingDots';

const logoSource = require('../../assets/images/paytrue-logo.png');

interface AnimatedCircleProps {
  active?: boolean;
}

const AnimatedCircleComponent = ({ active = true }: AnimatedCircleProps) => {
  const breath = useSharedValue(0);
  const rotate = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (!active) {
      return;
    }
    breath.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    rotate.value = withRepeat(
      withTiming(1, { duration: 10000, easing: Easing.linear }),
      -1,
      false,
    );
    glow.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [active, breath, glow, rotate]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(breath.value, [0, 1], [0.94, 1.06]) },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glow.value, [0, 1], [0.35, 0.75]),
    transform: [
      { scale: interpolate(glow.value, [0, 1], [0.92, 1.18]) },
    ],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value * 360}deg` }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.glow, glowStyle]} />
      <MovingDots size={200} />
      <Animated.View style={[styles.orbit, ringStyle]}>
        <View style={styles.orbitTick} />
      </Animated.View>
      <Animated.View style={[styles.orb, orbStyle]}>
        <LinearGradient
          colors={['#3B82F6', '#1D4ED8', '#0B1B3A']}
          start={{ x: 0.15, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.orbFill}>
          <Image source={logoSource} style={styles.logo} resizeMode="contain" />
        </LinearGradient>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#2563EB',
  },
  orbit: {
    position: 'absolute',
    width: 168,
    height: 168,
    borderRadius: 84,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  orbitTick: {
    position: 'absolute',
    top: -3,
    left: '50%',
    marginLeft: -3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  orb: {
    width: 112,
    height: 112,
    borderRadius: 56,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  orbFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 64,
    height: 64,
  },
});

export const AnimatedCircle = memo(AnimatedCircleComponent);
