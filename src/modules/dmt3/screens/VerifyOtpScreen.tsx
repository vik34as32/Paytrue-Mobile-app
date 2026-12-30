import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { OtpInput } from '@/modules/dmt/components/OtpInput';
import { ProgressStepper } from '@/modules/dmt/components/ProgressStepper';
import { useOtpTimer } from '@/modules/dmt/hooks/useOtpTimer';
import { prefetchDmt3Beneficiaries } from '@/modules/dmt3/hooks/useBeneficiaries';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import { pickRemitterId } from '@/modules/dmt3/utils/remitterFlow';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'VerifyOtp'>;

const VerifyOtpScreenComponent = ({ navigation }: Props) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { seconds, canResend, restart } = useOtpTimer(60);
  const queryClient = useQueryClient();
  const pendingMobile = useDmt3Store(state => state.pendingMobile);
  const setRemitter = useDmt3Store(state => state.setRemitter);
  const setBeneficiaries = useDmt3Store(state => state.setBeneficiaries);
  const setReferenceKey = useDmt3Store(state => state.setReferenceKey);
  const setWorkflowStep = useDmt3Store(state => state.setWorkflowStep);
  const showToast = useDmt3Store(state => state.showToast);

  const onVerify = async () => {
    if (otp.length < 4) {
      showToast('Enter complete OTP');
      return;
    }

    setLoading(true);
    try {
      const remitter = await dmt3Service.verifyRemitterOtp(pendingMobile, otp);
      setRemitter(remitter);
      if (remitter.referenceKey) {
        setReferenceKey(remitter.referenceKey);
      }
      setWorkflowStep('beneficiary');
      try {
        await prefetchDmt3Beneficiaries(
          queryClient,
          remitter.mobile || pendingMobile,
          pickRemitterId(remitter),
        );
      } catch {
        setBeneficiaries([]);
      }
      showToast('OTP verified successfully');
      navigation.replace('BeneficiaryList');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'OTP verification failed',
      );
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    setLoading(true);
    try {
      await dmt3Service.resendRemitterOtp(pendingMobile);
      restart();
      showToast('OTP resent successfully');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DmtScreen
      title="Verify OTP"
      subtitle={`Sent to ${pendingMobile || 'mobile'}`}
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton title="Verify OTP" loading={loading} onPress={onVerify} />
      }>
      <ProgressStepper steps={['Details', 'OTP', 'Done']} currentStep={1} />
      <DmtCard>
        <Text style={styles.title}>Enter OTP</Text>
        <Text style={styles.copy}>Enter the OTP received on remitter mobile.</Text>
        <OtpInput value={otp} onChange={setOtp} />
        <View style={styles.timerRow}>
          {canResend ? (
            <Pressable onPress={onResend} disabled={loading}>
              <Text style={styles.resend}>Resend OTP</Text>
            </Pressable>
          ) : (
            <Text style={styles.timer}>
              Resend in 00:{String(seconds).padStart(2, '0')}
            </Text>
          )}
        </View>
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
  timerRow: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
  timer: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  resend: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
});

export const VerifyOtpScreen = memo(VerifyOtpScreenComponent);
