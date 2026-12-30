import React, { memo, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { BIOMETRIC_DEVICES } from '@/modules/aeps/constants/aepsData';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';

type Props = NativeStackScreenProps<AepsStackParamList, 'BiometricSuccess'>;

const BiometricSuccessScreenComponent = ({ navigation }: Props) => {
  const scale = useSharedValue(0.5);
  const selectedDevice = useAepsStore(state => state.selectedDevice);
  const retailer = useAepsStore(state => state.retailer);
  const setAuthenticated = useAepsStore(state => state.setAuthenticated);

  const device = useMemo(
    () =>
      BIOMETRIC_DEVICES.find(item => item.id === selectedDevice) ??
      BIOMETRIC_DEVICES[0],
    [selectedDevice],
  );

  useEffect(() => {
    setAuthenticated(true);
    scale.value = withSpring(1, { damping: 12, stiffness: 140 });
  }, [scale, setAuthenticated]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <LinearGradient
      colors={[device.accent, device.accentDark]}
      style={styles.root}>
      <View style={styles.content}>
        <Animated.View style={[styles.tick, animatedStyle]}>
          <MaterialCommunityIcons name="check" size={42} color={device.accent} />
        </Animated.View>
        <Text style={styles.title}>Login Successful</Text>
        <Text style={styles.subtitle}>Welcome back!</Text>

        <View style={styles.card}>
          <View style={styles.profileRow}>
            <View style={[styles.avatar, { backgroundColor: `${device.accent}22` }]}>
              <MaterialCommunityIcons
                name="account"
                size={28}
                color={device.accentDark}
              />
            </View>
            <View>
              <Text style={styles.cardTitle}>Retailer Profile</Text>
              <Text style={styles.cardHint}>Biometric verified securely</Text>
            </View>
          </View>
          <SummaryRow label="Retailer Name" value={retailer.name} />
          <SummaryRow label="Retailer ID" value={retailer.retailerId} />
          <SummaryRow label="Last Login" value={retailer.lastLogin} />
        </View>
      </View>

      <View style={styles.cta}>
        <GradientButton
          title="Go to Dashboard"
          onPress={() => navigation.replace('AepsDashboard')}
        />
        <View style={styles.secureRow}>
          <MaterialCommunityIcons
            name="shield-check"
            size={16}
            color="rgba(255,255,255,0.9)"
          />
          <Text style={styles.secureText}>Secure & Protected</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.white,
  },
  subtitle: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.lg,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: Spacing.xl,
  },
  card: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  cardTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  cardHint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginTop: 2,
  },
  cta: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  secureRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  secureText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.92)',
  },
});

export const BiometricSuccessScreen = memo(BiometricSuccessScreenComponent);
