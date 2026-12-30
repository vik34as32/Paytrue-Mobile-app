import React, { memo, useCallback } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { OnboardingShell } from '@/modules/onboarding/components/OnboardingShell';
import { StatusCard } from '@/modules/onboarding/components/StatusCard';
import { useOnboardingGate } from '@/modules/onboarding/hooks/useOnboardingGate';
import type { RootStackParamList } from '@/navigation/types';
import { getErrorMessage } from '@/utils/error';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MiniKycScreenComponent = () => {
  const navigation = useNavigation<Nav>();
  const { gate, miniKyc, refetchAll, isLoading } = useOnboardingGate(true);

  useFocusEffect(
    useCallback(() => {
      void refetchAll();
    }, [refetchAll]),
  );

  const continueFlow = useCallback(() => {
    if (!gate) {
      return;
    }
    if (gate.route === 'MiniKyc') {
      navigation.navigate('MerchantBiometric');
      return;
    }
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: gate.route }],
      }),
    );
  }, [gate, navigation]);

  const onRefresh = useCallback(async () => {
    try {
      await refetchAll();
      showToast('Status refreshed', 'success');
    } catch (error) {
      showToast(getErrorMessage(error, 'Unable to refresh status'), 'error');
    }
  }, [refetchAll]);

  return (
    <OnboardingShell
      icon="card-account-details-outline"
      title="Complete Mini KYC"
      subtitle="Finish InstantPay outlet biometric so you can create MPIN and use AEPS."
      footer={
        <>
          <GradientButton
            title="Complete InstantPay Biometric"
            onPress={() => navigation.navigate('MerchantBiometric')}
            disabled={isLoading}
          />
          <GradientButton
            title={isLoading ? 'Checking…' : 'Check Status & Continue'}
            onPress={continueFlow}
            loading={isLoading}
            disabled={isLoading}
          />
          <Pressable
            style={styles.secondary}
            onPress={() => navigation.navigate('EditProfile')}>
            <Text style={styles.secondaryText}>Update Profile KYC</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={onRefresh}>
            {miniKyc.isFetching ? (
              <ActivityIndicator color={Colors.primary} />
            ) : (
              <Text style={styles.secondaryText}>Refresh Status</Text>
            )}
          </Pressable>
        </>
      }>
      <StatusCard
        icon="shield-half-full"
        tone="warning"
        title="InstantPay Biometric Required"
        subtitle={
          miniKyc.data?.message ||
          'Complete InstantPay biometric KYC to continue activation and unlock AEPS.'
        }
        footer={`Current status: ${miniKyc.data?.status || 'PENDING'}`}
      />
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

export const MiniKycScreen = memo(MiniKycScreenComponent);
