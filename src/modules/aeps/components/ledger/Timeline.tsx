import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInLeft } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsLedgerTimelineStep } from '@/modules/aeps/types/ledger.types';

interface TimelineProps {
  steps: AepsLedgerTimelineStep[];
}

const TimelineComponent = ({ steps }: TimelineProps) => (
  <View style={styles.wrap}>
    {steps.map((step, index) => {
      const isLast = index === steps.length - 1;
      return (
        <Animated.View
          key={step.id}
          entering={FadeInLeft.delay(index * 80).duration(280)}
          style={styles.row}>
          <View style={styles.rail}>
            <View
              style={[
                styles.dot,
                step.completed && styles.dotDone,
                step.active && styles.dotActive,
              ]}>
              <MaterialCommunityIcons
                name={
                  step.completed
                    ? 'check'
                    : step.active
                      ? 'progress-clock'
                      : 'circle-outline'
                }
                size={12}
                color={Colors.white}
              />
            </View>
            {!isLast ? (
              <View
                style={[
                  styles.line,
                  step.completed && styles.lineDone,
                ]}
              />
            ) : null}
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>{step.title}</Text>
            {step.description ? (
              <Text style={styles.desc}>{step.description}</Text>
            ) : null}
          </View>
        </Animated.View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  wrap: { paddingTop: Spacing.sm },
  row: { flexDirection: 'row', minHeight: 64 },
  rail: { width: 28, alignItems: 'center' },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: '#22C55E' },
  dotActive: { backgroundColor: Colors.primary },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: '#E5E7EB',
    marginVertical: 4,
  },
  lineDone: { backgroundColor: '#86EFAC' },
  copy: { flex: 1, paddingLeft: Spacing.md, paddingBottom: Spacing.md },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  desc: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 18,
  },
});

export const LedgerTimeline = memo(TimelineComponent);
