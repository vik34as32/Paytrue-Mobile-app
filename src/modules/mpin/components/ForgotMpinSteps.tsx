import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import { Spacing } from '@/constants/spacing';

const STEPS = ['Mobile', 'OTP', 'New MPIN'] as const;

interface ForgotMpinStepsProps {
  current: 1 | 2 | 3;
}

const ForgotMpinStepsComponent = ({ current }: ForgotMpinStepsProps) => (
  <View style={styles.row}>
    {STEPS.map((label, index) => {
      const step = (index + 1) as 1 | 2 | 3;
      const active = step === current;
      const done = step < current;
      return (
        <View key={label} style={styles.item}>
          <View
            style={[
              styles.dot,
              done && styles.dotDone,
              active && styles.dotActive,
            ]}>
            <Text
              style={[
                styles.num,
                (active || done) && styles.numActive,
              ]}>
              {done ? '✓' : String(step)}
            </Text>
          </View>
          <Text style={[styles.label, active && styles.labelActive]}>
            {label}
          </Text>
          {index < STEPS.length - 1 ? (
            <View style={[styles.line, done && styles.lineDone]} />
          ) : null}
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  item: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.inputBackground,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dotDone: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  num: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  numActive: {
    color: Colors.white,
  },
  label: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.tabInactive,
  },
  labelActive: {
    color: Colors.heading,
  },
  line: {
    position: 'absolute',
    top: 14,
    left: '55%',
    width: '90%',
    height: 2,
    backgroundColor: Colors.border,
    zIndex: 0,
  },
  lineDone: {
    backgroundColor: Colors.success,
  },
});

export const ForgotMpinSteps = memo(ForgotMpinStepsComponent);
