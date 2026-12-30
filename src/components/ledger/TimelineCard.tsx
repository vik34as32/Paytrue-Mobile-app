import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { LedgerTimelineStep } from '@/components/ledger/types';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface TimelineItemProps {
  step: LedgerTimelineStep;
  theme: LedgerTheme;
  isLast: boolean;
  index: number;
}

const TimelineItemComponent = ({
  step,
  theme,
  isLast,
  index,
}: TimelineItemProps) => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (step.state === 'active') {
      pulse.value = withRepeat(
        withTiming(1.18, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    } else {
      pulse.value = withTiming(1, { duration: 200 });
    }
  }, [pulse, step.state]);

  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const done = step.state === 'done';
  const active = step.state === 'active';
  const color = done
    ? theme.successDark
    : active
      ? theme.warning
      : theme.body;

  return (
    <Animated.View
      entering={FadeInRight.delay(80 + index * 50).duration(280)}
      style={styles.row}>
      <View style={styles.rail}>
        <Animated.View
          style={[
            styles.dot,
            dotStyle,
            {
              backgroundColor: active || done ? color : theme.muted,
              borderColor: color,
            },
          ]}>
          <MaterialCommunityIcons
            name={step.icon as 'check'}
            size={12}
            color={done || active ? theme.white : theme.body}
          />
        </Animated.View>
        {!isLast ? (
          <View
            style={[
              styles.line,
              {
                backgroundColor: done ? theme.success : theme.border,
              },
            ]}
          />
        ) : null}
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.heading }]}>{step.title}</Text>
        <Text style={[styles.desc, { color: theme.body }]}>
          {step.description}
        </Text>
        <Text style={[styles.when, { color: theme.body }]}>
          {[step.date, step.time].filter(Boolean).join(' · ') || '—'}
        </Text>
      </View>
    </Animated.View>
  );
};

export const TimelineItem = memo(TimelineItemComponent);

interface TimelineCardProps {
  steps: LedgerTimelineStep[];
  theme: LedgerTheme;
}

const TimelineCardComponent = ({ steps, theme }: TimelineCardProps) => (
  <View
    style={[
      styles.card,
      Shadow.soft,
      {
        backgroundColor: theme.surfaceElevated,
        borderColor: theme.border,
      },
    ]}>
    <Text style={[styles.heading, { color: theme.heading }]}>Timeline</Text>
    {steps.map((step, index) => (
      <TimelineItem
        key={step.id}
        step={step}
        theme={theme}
        index={index}
        isLast={index === steps.length - 1}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  heading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    marginBottom: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    minHeight: 72,
  },
  rail: {
    width: 28,
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    flex: 1,
    width: 2,
    marginTop: 4,
    marginBottom: 4,
    borderRadius: 1,
  },
  copy: {
    flex: 1,
    paddingBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  desc: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  when: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
});

export const TimelineCard = memo(TimelineCardComponent);
