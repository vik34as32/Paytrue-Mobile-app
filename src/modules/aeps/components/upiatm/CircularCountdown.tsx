import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import { formatUpiAtmTimer } from '@/modules/aeps/utils/upiAtmStatus';

interface CircularCountdownProps {
  remaining: number;
  total: number;
  size?: number;
}

const CircularCountdownComponent = ({
  remaining,
  total,
  size = 112,
}: CircularCountdownProps) => {
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? Math.min(1, Math.max(0, remaining / total)) : 0;
  const strokeDashoffset = circumference * (1 - progress);

  const color = useMemo(() => {
    if (remaining <= 0) {
      return Colors.danger;
    }
    if (remaining <= 60) {
      return Colors.warning;
    }
    return Colors.successDark;
  }, [remaining]);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(15,23,42,0.08)"
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.labelWrap}>
        <Text style={[styles.timer, { color }]}>
          {formatUpiAtmTimer(Math.max(0, remaining))}
        </Text>
        <Text style={styles.caption}>
          {remaining <= 0 ? 'Expired' : 'Expires in'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  labelWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timer: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    letterSpacing: 1,
  },
  caption: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
});

export const CircularCountdown = memo(CircularCountdownComponent);
