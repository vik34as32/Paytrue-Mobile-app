import React, { memo, useCallback, useEffect, useState } from 'react';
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
import { DMT_STEPS, stepIndex } from '@/modules/dmt/types';
import { VerifyMpinBottomSheet } from '@/modules/mpin';

type Props = NativeStackScreenProps<DmtStackParamList, 'TransferOtp'>;

const TransferOtpScreenComponent = ({ navigation }: Props) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [mpinVisible, setMpinVisible] = useState(false);
  const { seconds, canResend, restart } = useOtpTimer(60);

  const remitter = useDmtStore(state => state.remitter);
  const transferAmount = useDmtStore(state => state.transferAmount);
  const transferMode = useDmtStore(state => state.transferMode);
  const referenceKey = useDmtStore(state => state.referenceKey);
  const otpReference = useDmtStore(state => state.otpReference);
  const setOtpContext = useDmtStore(state => state.setOtpContext);
  const setReferenceKey = useDmtStore(state => state.setReferenceKey);
  const setPendingTransferOtp = useDmtStore(state => state.setPendingTransferOtp);
  const setPendingTransferMpin = useDmtStore(
    state => state.setPendingTransferMpin,
  );
  const setMpinVerified = useDmtStore(state => state.setMpinVerified);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const showToast = useDmtStore(state => state.showToast);

  const activeRef = otpReference || referenceKey;

  const sendOtp = async () => {
    if (!remitter?.mobile) {
      showToast('Remitter missing');
      return;
    }
    setLoading(true);
    try {
      const result = await dmtService.generateTransferOtp(
        remitter.mobile,
        Number(transferAmount),
        activeRef || undefined,
        transferMode,
      );
      if (result.referenceKey) {
        setOtpContext('transfer', result.referenceKey);
        setReferenceKey(result.referenceKey);
      }
      showToast('Transaction OTP sent');
      restart();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to send OTP');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setWorkflowStep('transfer');
    sendOtp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onVerify = async () => {
    if (otp.length !== 6) {
      showToast('Enter complete 6-digit OTP');
      return;
    }
    if (!remitter?.mobile) {
      showToast('Remitter missing');
      return;
    }
    const ref = otpReference || referenceKey;
    if (!ref) {
      showToast('OTP reference missing. Please resend OTP.');
      return;
    }

    setLoading(true);
    try {
      await dmtService.verifyTransferOtp({
        senderMobile: remitter.mobile,
        otp,
        referenceKey: ref,
        amount: Number(transferAmount),
        transferMode,
      });
      setPendingTransferOtp(otp);
      showToast('OTP verified');
      setMpinVisible(true);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const onMpinVerified = useCallback(
    (mpin: string) => {
      setPendingTransferMpin(mpin);
      setMpinVerified(true);
      setMpinVisible(false);
      navigation.replace('Processing');
    },
    [navigation, setMpinVerified, setPendingTransferMpin],
  );

  return (
    <DmtScreen
      title="Transaction OTP"
      subtitle="Verify to complete transfer"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title="Verify & Transfer"
          loading={loading}
          onPress={onVerify}
        />
      }>
      <ProgressStepper steps={[...DMT_STEPS]} currentStep={stepIndex('transfer')} />
      <DmtCard>
        <Text style={styles.title}>Enter Transaction OTP</Text>
        <Text style={styles.copy}>
          OTP sent to remitter mobile {remitter?.mobile ? `+91 ${remitter.mobile}` : ''}
        </Text>
        <OtpInput value={otp} onChange={setOtp} />
        <View style={styles.timerRow}>
          {canResend ? (
            <Pressable onPress={sendOtp} disabled={loading}>
              <Text style={styles.resend}>Resend OTP</Text>
            </Pressable>
          ) : (
            <Text style={styles.timer}>
              Resend in 00:{String(seconds).padStart(2, '0')}
            </Text>
          )}
        </View>
      </DmtCard>

      <VerifyMpinBottomSheet
        visible={mpinVisible}
        title="Verify MPIN"
        subtitle={`Confirm MPIN to continue ${(transferMode ?? 'IMPS').toUpperCase()} transfer`}
        onClose={() => setMpinVisible(false)}
        onVerified={onMpinVerified}
      />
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

export const TransferOtpScreen = memo(TransferOtpScreenComponent);
