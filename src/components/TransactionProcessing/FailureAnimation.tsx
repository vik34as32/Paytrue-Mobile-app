import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface FailureAnimationProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  onHome?: () => void;
}

const FailureAnimationComponent = ({
  title = 'Transaction Failed',
  message = 'Something went wrong. Please try again.',
  onRetry,
  onHome,
}: FailureAnimationProps) => (
  <Animated.View entering={FadeIn.duration(320)} style={styles.wrap}>
    <View style={styles.ring} />
    <Animated.View entering={ZoomIn.duration(400)} style={styles.badge}>
      <MaterialCommunityIcons name="close" size={42} color={Colors.white} />
    </Animated.View>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.message}>{message}</Text>
    <View style={styles.actions}>
      {onRetry ? (
        <Pressable style={styles.retryBtn} onPress={onRetry}>
          <MaterialCommunityIcons
            name="refresh"
            size={18}
            color={Colors.white}
          />
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      ) : null}
      {onHome ? (
        <Pressable style={styles.homeBtn} onPress={onHome}>
          <MaterialCommunityIcons
            name="home-outline"
            size={18}
            color={Colors.white}
          />
          <Text style={styles.retryText}>Back to Home</Text>
        </Pressable>
      ) : null}
    </View>
  </Animated.View>
);

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  ring: {
    position: 'absolute',
    top: 0,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(239,68,68,0.2)',
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  title: {
    marginTop: Spacing.xl,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
    textAlign: 'center',
  },
  message: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.72)',
    textAlign: 'center',
    lineHeight: 22,
  },
  actions: {
    marginTop: Spacing.xl,
    width: '100%',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  retryBtn: {
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  homeBtn: {
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  retryText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
});

export const FailureAnimation = memo(FailureAnimationComponent);
