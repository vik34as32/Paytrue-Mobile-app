import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { OnboardingShell } from '@/modules/onboarding/components/OnboardingShell';
import { StatusCard } from '@/modules/onboarding/components/StatusCard';
import { useOnboardingGate } from '@/modules/onboarding/hooks/useOnboardingGate';
import type { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const RegisterBiometricScreenComponent = () => {
  const navigation = useNavigation<Nav>();
  const { gate, biometric, refetchAll, isLoading } = useOnboardingGate(true);
  const rejected = biometric.data?.status === 'REJECTED';

  useFocusEffect(
    useCallback(() => {
      void refetchAll();
    }, [refetchAll]),
  );

  const syncRoute = useCallback(() => {
    if (!gate) {
      return;
    }
    if (gate.route !== 'RegisterBiometric') {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: gate.route }],
        }),
      );
    }
  }, [gate, navigation]);

  useFocusEffect(
    useCallback(() => {
      syncRoute();
    }, [syncRoute]),
  );

  return (
    <OnboardingShell
      icon="fingerprint"
      title="Register Biometric"
      subtitle="Capture your outlet biometric using Morpho or Mantra to unlock AEPS, DMT and UPI ATM."
      footer={
        <>
          <GradientButton
            title="Start Registration"
            onPress={() => navigation.navigate('MerchantBiometric')}
            disabled={isLoading}
          />
          <Pressable
            style={styles.secondary}
            onPress={async () => {
              await refetchAll();
              showToast('Biometric status refreshed', 'success');
              syncRoute();
            }}>
            <Text style={styles.secondaryText}>Refresh Status</Text>
          </Pressable>
        </>
      }>
      <StatusCard
        icon={rejected ? 'close-octagon-outline' : 'fingerprint'}
        tone={rejected ? 'danger' : 'info'}
        title={rejected ? 'Registration Rejected' : 'Biometric Not Registered'}
        subtitle={
          rejected
            ? biometric.data?.reason ||
              biometric.data?.message ||
              'Your previous biometric registration was rejected. Please try again.'
            : 'Start registration to submit your biometric for verification.'
        }
        footer={`Status: ${biometric.data?.rawStatus || 'NOT_REGISTERED'}`}
      />
      <Text style={styles.hint}>
        After submission you will see a pending or approval-pending screen until
        your biometric is approved.
      </Text>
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
  hint: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
    textAlign: 'center',
  },
});

export const RegisterBiometricScreen = memo(RegisterBiometricScreenComponent);
