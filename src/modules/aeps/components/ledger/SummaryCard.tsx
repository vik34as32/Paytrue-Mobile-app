import React, { memo, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface SummaryCardProps {
  title: string;
  value: number;
  format?: 'number' | 'currency';
  icon: string;
  index?: number;
}

const formatValue = (value: number, format: 'number' | 'currency') => {
  if (format === 'currency') {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  }
  return Math.round(value).toLocaleString('en-IN');
};

const SummaryCardComponent = ({
  title,
  value,
  format = 'number',
  icon,
  index = 0,
}: SummaryCardProps) => {
  const [display, setDisplay] = useState(0);
  const scale = useSharedValue(0.96);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 160 });
    let frame = 0;
    const steps = 18;
    const id = setInterval(() => {
      frame += 1;
      setDisplay(Math.round((value * frame) / steps));
      if (frame >= steps) {
        setDisplay(value);
        clearInterval(id);
      }
    }, 28);
    return () => clearInterval(id);
  }, [scale, value]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 60).duration(320)}
      style={[styles.card, animStyle]}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons
          name={icon as 'cash'}
          size={20}
          color={Colors.primary}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{formatValue(display, format)}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 156,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...Shadow.soft,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFF4ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    marginBottom: 4,
  },
  value: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
});

export const SummaryCard = memo(SummaryCardComponent);
