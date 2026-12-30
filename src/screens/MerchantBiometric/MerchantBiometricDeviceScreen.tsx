import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { BIOMETRIC_DEVICES } from '@/modules/aeps/constants/aepsData';
import { biometricService } from '@/modules/aeps/services/biometric.service';
import type { BiometricDeviceType } from '@/modules/aeps/types';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import type { RootStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  fetchBiometricStatus,
  registerMerchantOutlet,
} from '@/redux/slices/biometricKycSlice';
import { getRetailerUserId } from '@/utils/profile';

type Props = NativeStackScreenProps<RootStackParamList, 'MerchantBiometric'>;

type InstallMap = Record<
  BiometricDeviceType,
  { installed: boolean; packageName: string | null }
>;

const MerchantBiometricDeviceScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.auth.user);
  const profileState = useAppSelector(state => state.profile.profile);
  const bioStatus = useAppSelector(state => state.biometricKyc.status);
  const bioLoading = useAppSelector(state => state.biometricKyc.loading);
  const submitting = useAppSelector(state => state.biometricKyc.submitting);
  const retailerId = getRetailerUserId(profileState) || getRetailerUserId(profile);
  const [deviceId, setDeviceId] = useState<BiometricDeviceType>('morpho');
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [installMap, setInstallMap] = useState<InstallMap>({
    morpho: { installed: false, packageName: null },
    mantra: { installed: false, packageName: null },
  });

  const refresh = useCallback(async () => {
    setChecking(true);
    setError(null);
    try {
      const morphoPkg = await biometricService.resolvePackage('morpho');
      const mantraPkg = await biometricService.resolvePackage('mantra');
      const next = {
        morpho: { installed: Boolean(morphoPkg), packageName: morphoPkg },
        mantra: { installed: Boolean(mantraPkg), packageName: mantraPkg },
      };
      setInstallMap(next);
      if (morphoPkg && !mantraPkg) {
        setDeviceId('morpho');
      } else if (mantraPkg && !morphoPkg) {
        setDeviceId('mantra');
      } else if (!morphoPkg && !mantraPkg) {
        setError('No biometric device detected');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to detect RD Service');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    if (retailerId) {
      void dispatch(fetchBiometricStatus(retailerId));
    }
  }, [dispatch, refresh, retailerId]);

  const anyInstalled = installMap.morpho.installed || installMap.mantra.installed;
  const bothInstalled = installMap.morpho.installed && installMap.mantra.installed;

  const selected = useMemo(
    () => BIOMETRIC_DEVICES.find(item => item.id === deviceId),
    [deviceId],
  );

  const onContinue = async () => {
    if (bioStatus?.gate === 'approved' || bioStatus?.gate === 'approval_pending') {
      navigation.replace('MerchantBiometricResult');
      return;
    }

    if (bioStatus?.gate === 'needs_outlet_register') {
      if (!retailerId) {
        setError('Retailer ID missing. Please re-login.');
        return;
      }
      const result = await dispatch(
        registerMerchantOutlet({
          retailerId,
          referenceKey: bioStatus.referenceKey || undefined,
        }),
      );
      if (!registerMerchantOutlet.fulfilled.match(result)) {
        setError((result.payload as string) || 'Unable to send outlet OTP');
        return;
      }
      navigation.navigate('MerchantOutletOtp', {
        retailerId,
        referenceKey: result.payload.referenceKey || bioStatus.referenceKey,
      });
      return;
    }

    if (!installMap[deviceId]?.installed) {
      setError('No biometric device detected');
      return;
    }
    try {
      const status = await biometricService.checkConnectivity(deviceId);
      if (!status.installed || !status.packageName) {
        setError(status.message);
        return;
      }
      navigation.navigate('MerchantBiometricCapture', {
        deviceType: deviceId,
        packageName: status.packageName,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Device check failed');
    }
  };

  return (
    <DmtScreen
      title="Outlet Biometric KYC"
      subtitle={
        bioStatus?.gate === 'needs_outlet_register'
          ? 'InstantPay outlet is not registered yet'
          : bioStatus?.status
            ? `Current status: ${bioStatus.status}`
            : 'Complete InstantPay fingerprint verification'
      }
      onBack={() => navigation.goBack()}
      footer={
        bioStatus?.gate === 'needs_outlet_register' || anyInstalled ? (
          <GradientButton
            title={
              submitting
                ? 'Please wait…'
                : bioStatus?.gate === 'needs_outlet_register'
                  ? 'Send Outlet OTP'
                  : 'Continue'
            }
            loading={submitting || bioLoading}
            onPress={onContinue}
          />
        ) : (
          <GradientButton title="Retry Detection" onPress={refresh} />
        )
      }>
      <DmtCard>
        <Text style={styles.heading}>Select RD Device</Text>
        <Text style={styles.copy}>
          Morpho and Mantra are supported. App auto-detects installed RD Service.
        </Text>

        {checking ? (
          <ActivityIndicator color={Colors.primary} style={styles.loader} />
        ) : null}

        {BIOMETRIC_DEVICES.map(device => {
          const installed = installMap[device.id]?.installed;
          const active = deviceId === device.id;
          if (!bothInstalled && !installed) {
            return null;
          }
          return (
            <Pressable
              key={device.id}
              style={[styles.deviceCard, active && styles.deviceActive]}
              onPress={() => setDeviceId(device.id)}
              disabled={!installed}>
              <View
                style={[
                  styles.deviceIcon,
                  { backgroundColor: `${device.accent}22` },
                ]}>
                <MaterialCommunityIcons
                  name="fingerprint"
                  size={22}
                  color={device.accentDark}
                />
              </View>
              <View style={styles.deviceCopy}>
                <Text style={styles.deviceName}>{device.name}</Text>
                <Text style={styles.deviceMeta}>
                  {installed ? 'RD Service detected' : 'Not installed'}
                </Text>
              </View>
              {active ? (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={22}
                  color={Colors.primary}
                />
              ) : null}
            </Pressable>
          );
        })}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {selected ? (
          <Text style={styles.hint}>Selected: {selected.serviceName}</Text>
        ) : null}
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  heading: {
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
    lineHeight: 21,
  },
  loader: { marginVertical: Spacing.md },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.card,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  deviceActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.softBlue,
  },
  deviceIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  deviceCopy: { flex: 1 },
  deviceName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  deviceMeta: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  error: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  hint: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
});

export const MerchantBiometricDeviceScreen = memo(
  MerchantBiometricDeviceScreenComponent,
);
