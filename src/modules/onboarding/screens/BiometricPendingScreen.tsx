import React, { memo, useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { OnboardingShell } from '@/modules/onboarding/components/OnboardingShell';
import { StatusCard } from '@/modules/onboarding/components/StatusCard';
import { useOnboardingGate } from '@/modules/onboarding/hooks/useOnboardingGate';
import type { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const BiometricPendingScreenComponent = () => {
  const navigation = useNavigation<Nav>();
  const { gate, biometric, refetchAll } = useOnboardingGate(true);
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.08, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  useFocusEffect(
    useCallback(() => {
      void refetchAll().then(() => {
        if (gate && gate.route !== 'BiometricPending') {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: gate.route }],
            }),
          );
        }
      });
    }, [gate, navigation, refetchAll]),
  );

  return (
    <OnboardingShell
      icon="fingerprint"
      title="Biometric Registration In Progress"
      subtitle="Please wait while we process your biometric registration."
      footer={
        <Pressable
          style={styles.secondary}
          onPress={async () => {
            await refetchAll();
            showToast('Status refreshed', 'success');
            if (gate && gate.route !== 'BiometricPending') {
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: gate.route }],
                }),
              );
            }
          }}>
          <Text style={styles.secondaryText}>Refresh Status</Text>
        </Pressable>
      }>
      <Animated.View style={pulseStyle}>
        <StatusCard
          icon="fingerprint"
          tone="warning"
          title="Processing Biometric"
          subtitle={
            biometric.data?.message ||
            'Your fingerprint capture is being processed. This screen will unlock once status updates.'
          }
          footer={`Status: ${biometric.data?.rawStatus || 'PENDING'}`}
        />
      </Animated.View>
    </OnboardingShell>
  );
};

const styles = StyleSheet.create({
  secondary: {
    height: 48,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  secondaryText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
});

export const BiometricPendingScreen = memo(BiometricPendingScreenComponent);
