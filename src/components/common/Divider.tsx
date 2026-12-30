import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

interface DividerProps {
  label?: string;
}

const DividerComponent = ({ label = 'or login with' }: DividerProps) => (
  <View style={styles.container}>
    <View style={styles.line} />
    <Text style={styles.label}>{label}</Text>
    <View style={styles.line} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.xl,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: Colors.border,
  },
  label: {
    ...Typography.divider,
    marginHorizontal: Spacing.md,
  },
});

export const Divider = memo(DividerComponent);
