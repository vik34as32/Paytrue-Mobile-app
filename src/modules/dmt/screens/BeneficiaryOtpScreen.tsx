import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { OtpInput } from '@/modules/dmt/components/OtpInput';
import { ProgressStepper } from '@/modules/dmt/components/ProgressStepper';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { DMT_STEPS, stepIndex } from '@/modules/dmt/types';

type Props = NativeStackScreenProps<DmtStackParamList, 'BeneficiaryOtp'>;

const BeneficiaryOtpScreenComponent = ({ navigation }: Props) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const remitter = useDmtStore(state => state.remitter);
  const pendingBeneficiaryId = useDmtStore(state => state.pendingBeneficiaryId);
  const otpReference = useDmtStore(state => state.otpReference);
  const referenceKey = useDmtStore(state => state.referenceKey);
  const setBeneficiaries = useDmtStore(state => state.setBeneficiaries);
  const setSelectedBeneficiary = useDmtStore(state => state.setSelectedBeneficiary);
  const showToast = useDmtStore(state => state.showToast);

  const onVerify = async () => {
    if (otp.length !== 6) {
      showToast('Enter complete 6-digit OTP');
      return;
    }
    if (!pendingBeneficiaryId) {
      showToast('Beneficiary reference missing');
      return;
    }
    const ref = otpReference || referenceKey;
    if (!ref) {
      showToast('OTP reference missing');
      return;
    }

    setLoading(true);
    try {
      const result = await dmtService.verifyBeneficiary({
        beneficiaryId: pendingBeneficiaryId,
        otp,
        referenceKey: ref,
      });
      let list = result.beneficiaries;
      if ((!list || !list.length) && remitter?.mobile) {
        list = await dmtService.listBeneficiaries(remitter.mobile);
      }
      setBeneficiaries(list);
      const created = list.find(item => item.id === pendingBeneficiaryId) || null;
      if (created) {
        setSelectedBeneficiary(created);
      }
      showToast('Beneficiary Verified Successfully');
      navigation.navigate('BeneficiaryList');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DmtScreen
      title="Verify Beneficiary"
      subtitle="Enter OTP sent by provider"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton title="Verify OTP" loading={loading} onPress={onVerify} />
      }>
      <ProgressStepper steps={[...DMT_STEPS]} currentStep={stepIndex('beneficiary')} />
      <DmtCard>
        <Text style={styles.title}>Beneficiary OTP</Text>
        <Text style={styles.copy}>Enter the OTP to activate this beneficiary.</Text>
        <OtpInput value={otp} onChange={setOtp} />
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    marginBottom: Spacing.xs,
  },
  copy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    marginBottom: Spacing.lg,
  },
});

export const BeneficiaryOtpScreen = memo(BeneficiaryOtpScreenComponent);
