import React, { memo, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';

type Props = NativeStackScreenProps<DmtStackParamList, 'BankVerification'>;

const BankVerificationScreenComponent = ({ navigation }: Props) => {
  const scale = useSharedValue(0.4);
  const bankVerification = useDmtStore(state => state.bankVerification);
  const pendingBeneficiaryId = useDmtStore(state => state.pendingBeneficiaryId);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 140 });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <DmtScreen
      title="Bank Verification"
      subtitle="Account check completed"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={pendingBeneficiaryId ? 'Verify OTP' : 'Continue'}
          variant="success"
          onPress={() =>
            navigation.navigate(
              pendingBeneficiaryId ? 'BeneficiaryOtp' : 'BeneficiaryList',
            )
          }
        />
      }>
      <View style={styles.successWrap}>
        <Animated.View style={[styles.tick, animatedStyle]}>
          <MaterialCommunityIcons name="check" size={42} color={Colors.white} />
        </Animated.View>
        <Text style={styles.successTitle}>Details Captured</Text>
        <Text style={styles.successCopy}>
          Continue to complete beneficiary activation.
        </Text>
      </View>

      <DmtCard>
        <SummaryRow
          label="Account Holder"
          value={bankVerification?.accountHolder ?? '-'}
        />
        <SummaryRow label="Bank" value={bankVerification?.bankName ?? '-'} />
        <SummaryRow
          label="Account"
          value={bankVerification?.accountNumber ?? '-'}
        />
        <SummaryRow label="IFSC" value={bankVerification?.ifsc ?? '-'} />
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  successWrap: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  tick: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  successTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  successCopy: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
  },
});

export const BankVerificationScreen = memo(BankVerificationScreenComponent);
