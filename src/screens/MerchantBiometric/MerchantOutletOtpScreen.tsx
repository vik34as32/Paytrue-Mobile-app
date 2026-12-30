import React, { memo, useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { APP_CONFIG } from '@/constants/config';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { OtpInput } from '@/modules/dmt/components/OtpInput';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import type { RootStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  fetchBiometricStatus,
  registerMerchantOutlet,
  verifyMerchantOutletOtp,
} from '@/redux/slices/biometricKycSlice';

type Props = NativeStackScreenProps<RootStackParamList, 'MerchantOutletOtp'>;

const MerchantOutletOtpScreenComponent = ({ navigation, route }: Props) => {
  const { retailerId } = route.params;
  const dispatch = useAppDispatch();
  const submitting = useAppSelector(state => state.biometricKyc.submitting);
  const [otp, setOtp] = useState('');
  const [referenceKey, setReferenceKey] = useState(
    route.params.referenceKey || '',
  );
  const [error, setError] = useState<string | null>(null);

  const onVerify = useCallback(async () => {
    if (otp.replace(/\D/g, '').length < 4) {
      setError('Enter the OTP received on Aadhaar-registered mobile');
      return;
    }
    setError(null);
    const result = await dispatch(
      verifyMerchantOutletOtp({
        retailerId,
        otp: otp.replace(/\D/g, ''),
        referenceKey: referenceKey || undefined,
      }),
    );
    if (!verifyMerchantOutletOtp.fulfilled.match(result)) {
      setError((result.payload as string) || 'OTP verification failed');
      return;
    }

    const latest = result.payload;
    showToast('Outlet registration verified', 'success');
    if (latest.gate === 'approved' || latest.gate === 'approval_pending') {
      navigation.replace('MerchantBiometricResult');
      return;
    }
    navigation.replace('MerchantBiometric');
  }, [dispatch, navigation, otp, referenceKey, retailerId]);

  const onResend = useCallback(async () => {
    setError(null);
    const result = await dispatch(
      registerMerchantOutlet({
        retailerId,
        referenceKey: referenceKey || undefined,
      }),
    );
    if (!registerMerchantOutlet.fulfilled.match(result)) {
      setError((result.payload as string) || 'Unable to resend OTP');
      return;
    }
    if (result.payload.referenceKey) {
      setReferenceKey(result.payload.referenceKey);
    }
    showToast(result.payload.message || 'OTP resent', 'success');
    void dispatch(fetchBiometricStatus(retailerId));
  }, [dispatch, referenceKey, retailerId]);

  return (
    <DmtScreen
      title="Verify Outlet OTP"
      subtitle="OTP is sent to the Aadhaar-registered mobile"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={submitting ? 'Verifying…' : 'Verify OTP'}
          loading={submitting}
          onPress={() => void onVerify()}
        />
      }>
      <DmtCard>
        <Text style={styles.heading}>InstantPay outlet registration</Text>
        <Text style={styles.copy}>
          Enter the OTP to register this outlet. After verification you can
          capture fingerprint for InstantPay biometric KYC and unlock AEPS.
        </Text>
        <OtpInput value={otp} onChange={setOtp} length={APP_CONFIG.OTP_LENGTH} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable style={styles.resend} onPress={() => void onResend()}>
          <Text style={styles.resendText}>Resend OTP</Text>
        </Pressable>
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  heading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  copy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  error: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  resend: {
    marginTop: Spacing.lg,
    height: 48,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
});

export const MerchantOutletOtpScreen = memo(MerchantOutletOtpScreenComponent);
