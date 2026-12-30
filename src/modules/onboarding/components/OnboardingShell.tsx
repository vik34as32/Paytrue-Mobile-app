import React, { memo, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface OnboardingShellProps {
  icon: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
  footer?: ReactNode;
}

const OnboardingShellComponent = ({
  icon,
  eyebrow = 'Retailer Activation',
  title,
  subtitle,
  children,
  footer,
}: OnboardingShellProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={[Colors.darkBlue, Colors.darkBlueMid, Colors.primaryDark]}
        style={styles.hero}>
        <Animated.View entering={FadeInUp.duration(360)} style={styles.iconWrap}>
          <MaterialCommunityIcons
            name={icon as 'fingerprint'}
            size={42}
            color={Colors.white}
          />
        </Animated.View>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </LinearGradient>

      <Animated.View
        entering={FadeInDown.delay(80).duration(360)}
        style={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, Spacing.lg) },
        ]}>
        <View style={styles.content}>{children}</View>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
  },
  hero: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  eyebrow: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.72)',
    letterSpacing: 0.4,
  },
  title: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 22,
  },
  body: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    marginTop: -Spacing.md,
  },
  content: {
    flex: 1,
  },
  footer: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
  },
});

export const OnboardingShell = memo(OnboardingShellComponent);
