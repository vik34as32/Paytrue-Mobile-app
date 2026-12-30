import React, { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';

interface ResendCountdownProps {
  seconds: number;
  canResend: boolean;
  loading?: boolean;
  onResend: () => void;
}

const formatTimer = (totalSeconds: number) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ResendCountdownComponent = ({
  seconds,
  canResend,
  loading,
  onResend,
}: ResendCountdownProps) => {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!canResend) {
    return (
      <Text style={styles.idle}>
        Resend OTP in <Text style={styles.timer}>{formatTimer(seconds)}</Text>
      </Text>
    );
  }

  return (
    <AnimatedPressable
      style={style}
      disabled={loading}
      hitSlop={8}
      onPressIn={() => {
        scale.value = withSpring(0.96);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
      onPress={onResend}>
      {loading ? (
        <ActivityIndicator color={Colors.authBlue} />
      ) : (
        <Text style={styles.active}>Resend OTP</Text>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  idle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  timer: {
    fontFamily: FontFamily.semiBold,
    color: Colors.authBlue,
  },
  active: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.authBlue,
  },
});

export const ResendCountdown = memo(ResendCountdownComponent);
