import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface ProgressStepperProps {
  steps: string[];
  currentStep: number;
}

const ProgressStepperComponent = ({ steps, currentStep }: ProgressStepperProps) => (
  <View style={styles.container}>
    {steps.map((step, index) => {
      const active = index <= currentStep;
      const isLast = index === steps.length - 1;
      return (
        <View key={step} style={styles.item}>
          <View style={styles.row}>
            <View style={[styles.dot, active && styles.dotActive]}>
              <Text style={[styles.dotText, active && styles.dotTextActive]}>
                {index + 1}
              </Text>
            </View>
            {!isLast ? (
              <View style={[styles.line, index < currentStep && styles.lineActive]} />
            ) : null}
          </View>
          <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
            {step}
          </Text>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  item: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: {
    backgroundColor: Colors.dmtPrimary,
  },
  dotText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: Colors.body,
  },
  dotTextActive: {
    color: Colors.white,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  lineActive: {
    backgroundColor: Colors.dmtPrimary,
  },
  label: {
    marginTop: 6,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.tabInactive,
  },
  labelActive: {
    color: Colors.dmtPrimary,
  },
});

export const ProgressStepper = memo(ProgressStepperComponent);
