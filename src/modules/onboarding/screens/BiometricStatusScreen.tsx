import React, { memo, useCallback } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { OnboardingShell } from '@/modules/onboarding/components/OnboardingShell';
import { StatusCard } from '@/modules/onboarding/components/StatusCard';
import { useBiometricStatus } from '@/modules/onboarding/hooks/useBiometricStatus';
import type { RootStackParamList } from '@/navigation/types';
import { getErrorMessage } from '@/utils/error';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const BiometricStatusScreenComponent = () => {
  const navigation = useNavigation<Nav>();
  const { data, isLoading, isError, error, refetch, isFetching } =
    useBiometricStatus(true);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const status = data?.status || 'UNKNOWN';

  const tone =
    status === 'APPROVED'
      ? 'success'
      : status === 'REJECTED'
        ? 'danger'
        : status === 'PENDING' || status === 'APPROVAL_PENDING'
          ? 'warning'
          : 'info';

  const title =
    status === 'APPROVED'
      ? 'Biometric Approved'
      : status === 'REJECTED'
        ? 'Registration Rejected'
        : status === 'PENDING'
          ? 'Biometric Registration In Progress'
          : status === 'APPROVAL_PENDING'
            ? 'Verification Under Review'
            : 'Register Biometric';

  return (
    <OnboardingShell
      icon="fingerprint"
      title="Biometric Status"
      subtitle="Live status from retailer biometric verification."
      footer={
        <>
          {status === 'NOT_REGISTERED' || status === 'REJECTED' ? (
            <GradientButton
              title="Start Registration"
              onPress={() => navigation.navigate('MerchantBiometric')}
            />
          ) : null}
          <Pressable style={styles.secondary} onPress={() => void refetch()}>
            {isFetching ? (
              <ActivityIndicator color={Colors.primary} />
            ) : (
              <Text style={styles.secondaryText}>Refresh Status</Text>
            )}
          </Pressable>
        </>
      }>
      {isLoading && !data ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : isError && !data ? (
        <StatusCard
          icon="alert-circle-outline"
          tone="danger"
          title="Unable to load status"
          subtitle={getErrorMessage(error, 'Please try again.')}
        />
      ) : (
        <StatusCard
          icon={status === 'APPROVED' ? 'check-decagram' : 'fingerprint'}
          tone={tone}
          title={title}
          subtitle={
            data?.reason ||
            data?.message ||
            'Complete biometric verification to unlock services.'
          }
          footer={`Status: ${data?.rawStatus || status}`}
        />
      )}
    </OnboardingShell>
  );
};

const styles = StyleSheet.create({
  loader: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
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

export const BiometricStatusScreen = memo(BiometricStatusScreenComponent);
