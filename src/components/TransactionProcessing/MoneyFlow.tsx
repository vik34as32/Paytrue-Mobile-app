import React, { memo, useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type {
  MoneyFlowEndpoint,
  MoneyFlowVariant,
} from '@/components/TransactionProcessing/types';

const logoSource = require('../../assets/images/paytrue-logo.png');

interface MoneyFlowProps {
  left: MoneyFlowEndpoint;
  right: MoneyFlowEndpoint;
  label: string;
  hint?: string;
  variant: MoneyFlowVariant;
  active?: boolean;
}

const Endpoint = ({
  endpoint,
  side,
}: {
  endpoint: MoneyFlowEndpoint;
  side: 'left' | 'right';
}) => {
  const float = useSharedValue(0);

  useEffect(() => {
    float.value = withDelay(
      side === 'left' ? 0 : 200,
      withRepeat(
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
  }, [float, side]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(float.value, [0, 1], [0, side === 'left' ? -5 : 5]) },
    ],
  }));

  const showLogo =
    endpoint.kind === 'paytrue' ||
    endpoint.kind === 'retailer' ||
    endpoint.kind === 'wallet';

  return (
    <Animated.View style={[styles.endpoint, style]}>
      <View style={styles.glowPod} />
      <View style={styles.pod}>
        {showLogo ? (
          <Image source={logoSource} style={styles.podLogo} resizeMode="contain" />
        ) : (
          <MaterialCommunityIcons
            name={endpoint.icon as 'bank-outline'}
            size={26}
            color={Colors.dmtPrimary}
          />
        )}
      </View>
      <Text style={styles.endpointLabel}>{endpoint.label}</Text>
    </Animated.View>
  );
};

const FlowTrail = ({
  variant,
  active,
}: {
  variant: MoneyFlowVariant;
  active: boolean;
}) => {
  const progress = useSharedValue(0);
  const spin = useSharedValue(0);

  useEffect(() => {
    if (!active) {
      return;
    }
    progress.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );
    spin.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.linear }),
      -1,
      false,
    );
  }, [active, progress, spin]);

  const travelerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.12, 0.88, 1], [0, 1, 1, 0]),
    transform: [
      {
        translateX: interpolate(progress.value, [0, 1], [0, 110]),
      },
      { scale: interpolate(progress.value, [0, 0.5, 1], [0.85, 1.1, 0.85]) },
    ],
  }));

  const syncStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));

  const midIcon =
    variant === 'sync'
      ? 'sync'
      : variant === 'document'
        ? 'file-document-outline'
        : variant === 'withdraw'
          ? 'arrow-left-bold'
          : 'currency-inr';

  return (
    <View style={styles.trail}>
      <View style={styles.dotsRow}>
        {Array.from({ length: 9 }, (_, i) => (
          <View key={i} style={styles.dot} />
        ))}
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color="rgba(255,255,255,0.55)"
        style={styles.arrow}
      />
      <Animated.View
        style={[
          styles.traveler,
          travelerStyle,
          variant === 'sync' ? syncStyle : undefined,
        ]}>
        <MaterialCommunityIcons
          name={midIcon as 'currency-inr'}
          size={16}
          color={Colors.white}
        />
      </Animated.View>
    </View>
  );
};

const MoneyFlowComponent = ({
  left,
  right,
  label,
  hint,
  variant,
  active = true,
}: MoneyFlowProps) => (
  <View style={styles.wrap}>
    <Text style={styles.label}>{label}</Text>
    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    <View style={styles.row}>
      <Endpoint endpoint={left} side="left" />
      <FlowTrail variant={variant} active={active} />
      <Endpoint endpoint={right} side="right" />
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.white,
    textAlign: 'center',
  },
  hint: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  endpoint: {
    width: 88,
    alignItems: 'center',
  },
  glowPod: {
    position: 'absolute',
    top: 4,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(59,130,246,0.35)',
  },
  pod: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  podLogo: {
    width: 30,
    height: 30,
  },
  endpointLabel: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  trail: {
    flex: 1,
    height: 44,
    marginHorizontal: Spacing.sm,
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  arrow: {
    position: 'absolute',
    right: -2,
  },
  traveler: {
    position: 'absolute',
    top: 6,
    left: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const MoneyFlow = memo(MoneyFlowComponent);
