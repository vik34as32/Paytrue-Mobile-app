import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface StepHeaderProps {
  icon: string;
  title: string;
  subtitle: string;
  progress: number;
  stepLabel: string;
  theme: ProfileUiTheme;
}

const StepHeaderComponent = ({
  icon,
  title,
  subtitle,
  progress,
  stepLabel,
  theme,
}: StepHeaderProps) => {
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withTiming(Math.min(100, Math.max(0, progress)), {
      duration: 320,
    });
  }, [progress, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: `${theme.primary}18` }]}>
          <MaterialCommunityIcons
            name={icon as 'account'}
            size={22}
            color={theme.primary}
          />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.stepLabel, { color: theme.primary }]}>
            {stepLabel}
          </Text>
          <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: theme.body }]}>{subtitle}</Text>
        </View>
      </View>
      <View style={[styles.track, { backgroundColor: theme.muted }]}>
        <Animated.View
          style={[styles.fill, fillStyle, { backgroundColor: theme.primary }]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1 },
  stepLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    marginBottom: 2,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});

export const StepHeader = memo(StepHeaderComponent);
