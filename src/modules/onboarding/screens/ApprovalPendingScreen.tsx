import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { OnboardingShell } from '@/modules/onboarding/components/OnboardingShell';
import { StatusCard } from '@/modules/onboarding/components/StatusCard';
import { useOnboardingGate } from '@/modules/onboarding/hooks/useOnboardingGate';
import type { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const ApprovalPendingScreenComponent = () => {
  const navigation = useNavigation<Nav>();
  const { gate, biometric, refetchAll } = useOnboardingGate(true);

  const syncRoute = useCallback(() => {
    if (gate && gate.route !== 'ApprovalPending') {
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
      void refetchAll().then(syncRoute);
    }, [refetchAll, syncRoute]),
  );

  return (
    <OnboardingShell
      icon="shield-search"
      title="Verification Under Review"
      subtitle="Your biometric has been submitted and is awaiting admin approval."
      footer={
        <Pressable
          style={styles.secondary}
          onPress={async () => {
            await refetchAll();
            showToast('Status refreshed', 'success');
            syncRoute();
          }}>
          <Text style={styles.secondaryText}>Refresh Status</Text>
        </Pressable>
      }>
      <StatusCard
        icon="timer-sand"
        tone="warning"
        title="Approval Pending"
        subtitle={
          biometric.data?.message ||
          'AEPS, DMT and UPI ATM stay locked until biometric approval is complete.'
        }
        footer={`Estimated time: ${
          biometric.data?.estimatedTime || 'Usually within 24–48 hours'
        }`}
      />

      <View style={styles.lockRow}>
        <MaterialCommunityIcons name="lock" size={18} color={Colors.body} />
        <Text style={styles.lockText}>Service Locked until APPROVED</Text>
      </View>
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
  lockRow: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  lockText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const ApprovalPendingScreen = memo(ApprovalPendingScreenComponent);
