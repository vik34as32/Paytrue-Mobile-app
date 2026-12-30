import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { FontFamily } from '@/constants/typography';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import {
  DETAIL_COLORS,
  type TimelineStep,
} from '@/modules/dmt/components/transactionDetail/detailHelpers';

interface TimelineCardProps {
  steps: TimelineStep[];
  delay?: number;
}

const TimelineCardComponent = ({ steps, delay = 0 }: TimelineCardProps) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(420)}
    style={styles.card}>
    <Text style={styles.title}>Timeline</Text>
    {steps.map((step, index) => {
      const isLast = index === steps.length - 1;
      return (
        <View key={step.id} style={styles.row}>
          <View style={styles.rail}>
            <View
              style={[
                styles.dot,
                step.active ? styles.dotActive : styles.dotIdle,
              ]}
            />
            {!isLast ? (
              <View
                style={[
                  styles.line,
                  step.active ? styles.lineActive : styles.lineIdle,
                ]}
              />
            ) : null}
          </View>
          <View style={[styles.content, !isLast && styles.contentGap]}>
            <Text
              style={[
                styles.stepTitle,
                !step.active && styles.stepTitleIdle,
              ]}>
              {step.title}
            </Text>
            <Text style={styles.stepTime}>{step.time}</Text>
          </View>
        </View>
      );
    })}
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: DETAIL_COLORS.card,
    borderRadius: Radius['3xl'],
    padding: Spacing.xl,
    ...Shadow.soft,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: DETAIL_COLORS.text,
    marginBottom: Spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  rail: {
    width: 24,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  dotActive: {
    backgroundColor: DETAIL_COLORS.success,
  },
  dotIdle: {
    backgroundColor: '#CBD5E1',
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 36,
    marginTop: 4,
    marginBottom: 4,
  },
  lineActive: {
    backgroundColor: '#86EFAC',
  },
  lineIdle: {
    backgroundColor: '#E2E8F0',
  },
  content: {
    flex: 1,
    paddingLeft: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  contentGap: {
    marginBottom: Spacing.sm,
  },
  stepTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: DETAIL_COLORS.text,
  },
  stepTitleIdle: {
    color: DETAIL_COLORS.secondary,
  },
  stepTime: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: DETAIL_COLORS.secondary,
  },
});

export const TimelineCard = memo(TimelineCardComponent);
