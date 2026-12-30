import React, { memo, useEffect } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface UpiAtmProcessingViewProps {
  title?: string;
  subtitle?: string;
  amountLabel?: string;
  statusLabel?: string;
  /** When true, hardware back is blocked. */
  lockBack?: boolean;
}

/**
 * Full-screen UPI ATM processing UI (presentation only).
 */
const UpiAtmProcessingViewComponent = ({
  title = 'Processing Transaction',
  subtitle = 'Please wait while we are processing your request.',
  amountLabel,
  statusLabel,
  lockBack = true,
}: UpiAtmProcessingViewProps) => {
  const spin = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(
      withTiming(1, { duration: 1400, easing: Easing.linear }),
      -1,
      false,
    );
    pulse.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse, spin]);

  useEffect(() => {
    if (!lockBack) {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [lockBack]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + pulse.value * 0.35,
    transform: [{ scale: 0.92 + pulse.value * 0.1 }],
  }));

  return (
    <View style={styles.root}>
      <Animated.View entering={FadeIn.duration(360)} style={styles.content}>
        <View style={styles.loaderWrap}>
          <Animated.View style={[styles.glow, glowStyle]} />
          <Animated.View style={[styles.ring, ringStyle]} />
          <View style={styles.iconBubble}>
            <MaterialCommunityIcons
              name="shield-lock-outline"
              size={36}
              color={Colors.dmtPrimary}
            />
          </View>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {amountLabel ? <Text style={styles.amount}>{amountLabel}</Text> : null}
        {statusLabel ? (
          <Text style={styles.status}>Status · {statusLabel}</Text>
        ) : null}

        <View style={styles.secureCard}>
          <View style={styles.secureIcon}>
            <MaterialCommunityIcons
              name="lock-check-outline"
              size={22}
              color={Colors.successDark}
            />
          </View>
          <View style={styles.secureCopy}>
            <Text style={styles.secureTitle}>Secure Transaction</Text>
            <Text style={styles.secureText}>
              Your transaction is protected with 256-bit encryption.
            </Text>
          </View>
        </View>

        <Text style={styles.footerNote}>Do not close the application.</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  loaderWrap: {
    width: 148,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  glow: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: '#93C5FD',
  },
  ring: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 5,
    borderColor: '#DBEAFE',
    borderTopColor: Colors.dmtPrimary,
  },
  iconBubble: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    color: Colors.aepsNavy,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  amount: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    color: Colors.dmtPrimary,
  },
  status: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.dmtPrimaryDark,
  },
  secureCard: {
    marginTop: Spacing['2xl'],
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.secureBg,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    ...Shadow.soft,
  },
  secureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secureCopy: { flex: 1 },
  secureTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.successDark,
  },
  secureText: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
  footerNote: {
    marginTop: Spacing.xl,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const UpiAtmProcessingView = memo(UpiAtmProcessingViewComponent);

/** Alias matching requested component name. */
export const ProcessingScreen = UpiAtmProcessingView;
