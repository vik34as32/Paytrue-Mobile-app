import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Radius, Spacing } from '@/constants/spacing';

const Bone = ({ style }: { style?: object }) => {
  const opacity = useSharedValue(0.45);
  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [opacity]);
  const anim = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.bone, style, anim]} />;
};

const LedgerSkeletonComponent = () => (
  <View style={styles.wrap}>
    <View style={styles.summaryRow}>
      {[0, 1, 2, 3].map(i => (
        <Bone key={i} style={styles.summary} />
      ))}
    </View>
    {[0, 1, 2, 3, 4].map(i => (
      <View key={i} style={styles.card}>
        <View style={styles.row}>
          <Bone style={styles.chip} />
          <Bone style={styles.chipSm} />
        </View>
        <Bone style={styles.line} />
        <Bone style={styles.lineShort} />
        <Bone style={styles.line} />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  wrap: { paddingTop: Spacing.sm },
  summaryRow: { flexDirection: 'row', marginBottom: Spacing.md },
  summary: {
    width: 156,
    height: 96,
    borderRadius: 16,
    marginRight: Spacing.md,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  bone: {
    backgroundColor: '#E5E7EB',
    borderRadius: Radius.md,
  },
  chip: { width: 110, height: 24, borderRadius: 12 },
  chipSm: { width: 72, height: 24, borderRadius: 12 },
  line: { height: 14, marginBottom: Spacing.sm, width: '100%' },
  lineShort: { height: 14, marginBottom: Spacing.sm, width: '60%' },
});

export const LedgerSkeleton = memo(LedgerSkeletonComponent);
