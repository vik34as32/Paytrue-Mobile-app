import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

export type ProcessingTimelineStepStatus =
  | 'pending'
  | 'active'
  | 'done'
  | 'failed';

export interface ProcessingTimelineStep {
  id: string;
  title: string;
  status: ProcessingTimelineStepStatus;
}

interface ProcessingStepsProps {
  steps: ProcessingTimelineStep[];
}

const iconFor = (status: ProcessingTimelineStepStatus): string => {
  switch (status) {
    case 'done':
      return 'check';
    case 'failed':
      return 'close';
    case 'active':
      return 'loading';
    default:
      return 'circle-outline';
  }
};

const colorFor = (status: ProcessingTimelineStepStatus): string => {
  switch (status) {
    case 'done':
      return Colors.success;
    case 'failed':
      return Colors.danger;
    case 'active':
      return '#60A5FA';
    default:
      return 'rgba(255,255,255,0.35)';
  }
};

const ProcessingStepsComponent = ({ steps }: ProcessingStepsProps) => {
  if (!steps.length) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      {steps.map((step, index) => {
        const color = colorFor(step.status);
        const isLast = index === steps.length - 1;
        return (
          <Animated.View
            key={step.id}
            entering={FadeInDown.delay(index * 70).duration(280)}
            style={styles.row}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.dot,
                  {
                    borderColor: color,
                    backgroundColor:
                      step.status === 'pending'
                        ? 'transparent'
                        : `${color}33`,
                  },
                ]}>
                <MaterialCommunityIcons
                  name={iconFor(step.status) as 'check'}
                  size={14}
                  color={color}
                />
              </View>
              {!isLast ? (
                <View
                  style={[
                    styles.line,
                    {
                      backgroundColor:
                        step.status === 'done'
                          ? Colors.success
                          : 'rgba(255,255,255,0.16)',
                    },
                  ]}
                />
              ) : null}
            </View>
            <Text
              style={[
                styles.title,
                {
                  color:
                    step.status === 'pending'
                      ? 'rgba(255,255,255,0.45)'
                      : Colors.white,
                  fontFamily:
                    step.status === 'active' || step.status === 'done'
                      ? FontFamily.semiBold
                      : FontFamily.regular,
                },
              ]}>
              {step.title}
            </Text>
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    minHeight: 36,
  },
  rail: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 2,
    borderRadius: 1,
  },
  title: {
    flex: 1,
    marginLeft: Spacing.sm,
    paddingTop: 2,
    fontSize: FontSize.base,
    lineHeight: 22,
  },
});

export const ProcessingSteps = memo(ProcessingStepsComponent);
