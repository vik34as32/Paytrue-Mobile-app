import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { isValidMpinLength } from '@/modules/mpin/validations/mpin.validation';

interface MpinStrengthProps {
  mpin: string;
}

const isSequential = (value: string): boolean => {
  if (value.length < 3) {
    return false;
  }
  let asc = true;
  let desc = true;
  for (let i = 1; i < value.length; i += 1) {
    const prev = Number(value[i - 1]);
    const curr = Number(value[i]);
    if (curr !== prev + 1) {
      asc = false;
    }
    if (curr !== prev - 1) {
      desc = false;
    }
  }
  return asc || desc;
};

const isRepeated = (value: string): boolean =>
  value.length > 0 && /^(\d)\1+$/.test(value);

const MpinStrengthComponent = ({ mpin }: MpinStrengthProps) => {
  const { label, color, width, tips } = useMemo(() => {
    if (!mpin) {
      return {
        label: 'Enter MPIN',
        color: Colors.tabInactive,
        width: '0%',
        tips: ['Use 4 or 6 digits', 'Avoid 1234 / 0000'],
      };
    }

    const validLen = isValidMpinLength(mpin);
    const weakPattern = isSequential(mpin) || isRepeated(mpin);

    if (!validLen) {
      return {
        label: 'Incomplete',
        color: Colors.warning,
        width: `${Math.min((mpin.length / 6) * 100, 50)}%`,
        tips: ['MPIN must be 4 or 6 digits'],
      };
    }

    if (weakPattern) {
      return {
        label: 'Weak',
        color: Colors.danger,
        width: '34%',
        tips: ['Avoid sequential or repeated digits'],
      };
    }

    if (mpin.length === 6) {
      return {
        label: 'Strong',
        color: Colors.success,
        width: '100%',
        tips: ['Good — 6-digit MPIN'],
      };
    }

    return {
      label: 'Medium',
      color: Colors.warning,
      width: '66%',
      tips: ['Consider a 6-digit MPIN for stronger security'],
    };
  }, [mpin]);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>MPIN strength</Text>
        <Text style={[styles.score, { color }]}>{label}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: width as `${number}%`, backgroundColor: color }]} />
      </View>
      {tips.map(tip => (
        <Text key={tip} style={styles.tip}>
          {tip}
        </Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Spacing.lg,
    backgroundColor: Colors.inputBackground,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  score: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
  track: {
    height: 6,
    borderRadius: 999,
    backgroundColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  tip: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.tabInactive,
    marginTop: 2,
  },
});

export const MpinStrength = memo(MpinStrengthComponent);
