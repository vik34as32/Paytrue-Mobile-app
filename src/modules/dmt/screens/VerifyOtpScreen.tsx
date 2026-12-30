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
import { useOtpTimer } from '@/modules/dmt/hooks/useOtpTimer';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { isKycProceedMessage } from '@/modules/dmt/utils/remitterFlow';

type Props = NativeStackScreenProps<DmtStackParamList, 'VerifyOtp'>;

const VerifyOtpScreenComponent = ({ navigation }: Props) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { seconds, canResend, restart } = useOtpTimer(60);
  const pendingMobile = useDmtStore(state => state.pendingMobile);
  const pendingAadhaar = useDmtStore(state => state.pendingAadhaar);
  const storeReferenceKey = useDmtStore(state => state.referenceKey);
  const setRemitter = useDmtStore(state => state.setRemitter);
  const setBeneficiaries = useDmtStore(state => state.setBeneficiaries);
  const setReferenceKey = useDmtStore(state => state.setReferenceKey);
  const setPidOptionsXml = useDmtStore(state => state.setPidOptionsXml);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const setKycGate = useDmtStore(state => state.setKycGate);
  const showToast = useDmtStore(state => state.showToast);

  const openKyc = async (mobile: string, referenceKey: string) => {
    setWorkflowStep('biometric');
    setKycGate('PENDING', true);
    if (referenceKey) {
      try {
        const pidXml = await dmtService.getPidOptionsXml(mobile);
        setPidOptionsXml(pidXml);
      } catch {
        // Capture screen can retry PidOptions
      }
    }
    navigation.replace('DmtBioDevice');
  };

  const onVerify = async () => {
    if (otp.length !== 6) {
      showToast('Enter complete 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const result = await dmtService.verifyRemitterOtp(pendingMobile, otp);
      const remitter = result.remitter;
      const referenceKey =
        result.referenceKey || remitter.referenceKey || storeReferenceKey;
      setRemitter({ ...remitter, referenceKey });
      if (referenceKey) {
        setReferenceKey(referenceKey);
      }
      setBeneficiaries([]);

      const goToKyc =
        result.route === 'BIOMETRIC' ||
        result.route === 'UNKNOWN' ||
        result.route === 'REGISTER' ||
        isKycProceedMessage(result.message);

      showToast(
        result.message ||
          (goToKyc
            ? 'Mobile validated. Please complete KYC.'
            : 'OTP verified successfully'),
      );

      if (goToKyc) {
        await openKyc(remitter.mobile || pendingMobile, referenceKey);
        return;
      }

      setWorkflowStep('beneficiary');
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
      await dmtService.sendRemitterOtp(
        pendingMobile,
        pendingAadhaar || undefined,
        storeReferenceKey || undefined,
      );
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
        <Text style={styles.title}>Enter 6-digit OTP</Text>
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
