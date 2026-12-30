import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface SuccessAnimationProps {
  title?: string;
  subtitle?: string;
}

const SuccessAnimationComponent = ({
  title = 'Transaction Successful',
  subtitle = 'Redirecting to receipt…',
}: SuccessAnimationProps) => {
  const ring = useSharedValue(0);

  useEffect(() => {
    ring.value = withDelay(
      120,
      withSpring(1, { damping: 12, stiffness: 140 }),
    );
  }, [ring]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.6 + ring.value * 0.4 }],
    opacity: 0.35 + ring.value * 0.65,
  }));

  return (
    <Animated.View entering={FadeIn.duration(320)} style={styles.wrap}>
      <Animated.View style={[styles.ring, ringStyle]} />
      <Animated.View
        entering={ZoomIn.duration(420).easing(Easing.out(Easing.cubic))}
        style={styles.badge}>
        <MaterialCommunityIcons
          name="check-bold"
          size={42}
          color={Colors.white}
        />
      </Animated.View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  ring: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(16,185,129,0.22)',
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  title: {
    marginTop: Spacing.xl,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
});

export const SuccessAnimation = memo(SuccessAnimationComponent);
