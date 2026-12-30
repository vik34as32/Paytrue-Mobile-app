import React, { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DEFAULT_PID_OPTIONS, rdService } from '@/modules/aeps/native/RdService';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import type { RootStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  fetchBiometricStatus,
  registerMerchantOutlet,
  submitMerchantBiometricKyc,
} from '@/redux/slices/biometricKycSlice';
import { getRetailerUserId } from '@/utils/profile';

type Props = NativeStackScreenProps<RootStackParamList, 'MerchantBiometricCapture'>;

const MerchantBiometricCaptureScreenComponent = ({ navigation, route }: Props) => {
  const { deviceType, packageName } = route.params;
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.profile.profile);
  const submitting = useAppSelector(state => state.biometricKyc.submitting);

  const [phase, setPhase] = useState('Ready to capture');
  const [error, setError] = useState<string | null>(null);

  const onCapture = async () => {
    const retailerId = getRetailerUserId(profile);
    if (!retailerId) {
      setError('Retailer ID missing. Please re-login.');
      return;
    }

    setError(null);
    try {
      setPhase('Refreshing biometric status…');
      const statusResult = await dispatch(fetchBiometricStatus(retailerId));
      if (!fetchBiometricStatus.fulfilled.match(statusResult)) {
        throw new Error(
          (statusResult.payload as string) || 'Unable to refresh biometric status',
        );
      }

      const latest = statusResult.payload;
      if (latest.gate === 'approved' || latest.gate === 'approval_pending') {
        navigation.replace('MerchantBiometricResult');
        return;
      }
      if (latest.gate === 'needs_outlet_register') {
        const register = await dispatch(
          registerMerchantOutlet({
            retailerId,
            referenceKey: latest.referenceKey || undefined,
          }),
        );
        if (!registerMerchantOutlet.fulfilled.match(register)) {
          throw new Error(
            (register.payload as string) || 'Unable to start outlet registration',
          );
        }
        navigation.replace('MerchantOutletOtp', {
          retailerId,
          referenceKey: register.payload.referenceKey || latest.referenceKey,
        });
        return;
      }

      const referenceKey = latest.referenceKey || '';
      const referenceKeyType = latest.referenceKeyType || '';
      if (!referenceKey || !referenceKeyType) {
        throw new Error(
          'Reference key not received from biometric-status. Please contact support or retry later.',
        );
      }

      setPhase('Place finger on scanner…');
      const capture = await rdService.captureFingerprint(
        packageName,
        DEFAULT_PID_OPTIONS,
      );
      if (!capture.success || !capture.pidData) {
        throw new Error(
          capture.errInfo ||
            `Fingerprint capture failed${capture.errCode ? ` (${capture.errCode})` : ''}`,
        );
      }

      setPhase('Submitting biometric KYC…');
      const result = await dispatch(
        submitMerchantBiometricKyc({
          retailerId,
          pidDataXml: capture.pidData,
          referenceKey,
          referenceKeyType,
        }),
      );

      if (submitMerchantBiometricKyc.fulfilled.match(result)) {
        setPhase('Submitted successfully');
        navigation.replace('MerchantBiometricResult');
        return;
      }
      throw new Error(
        (result.payload as string) || 'Biometric KYC submission failed',
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Biometric KYC failed';
      setError(message);
      setPhase('Ready to retry');
    }
  };

  return (
    <DmtScreen
      title="Capture Fingerprint"
      subtitle={deviceType.toUpperCase()}
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={submitting ? 'Please wait…' : 'Capture & Submit'}
          loading={submitting}
          onPress={onCapture}
        />
      }>
      <DmtCard style={styles.card}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="fingerprint"
            size={48}
            color={Colors.primary}
          />
        </View>
        <Text style={styles.heading}>{phase}</Text>
        <Text style={styles.copy}>
          Keep your finger steady until the scanner LED turns off. This completes
          outlet biometric KYC for AEPS and DMT unlock.
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: 'center' },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  heading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    textAlign: 'center',
  },
  copy: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  error: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
  },
});

export const MerchantBiometricCaptureScreen = memo(
  MerchantBiometricCaptureScreenComponent,
);
