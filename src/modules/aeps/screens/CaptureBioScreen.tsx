import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { FingerprintPulse } from '@/modules/aeps/components/FingerprintPulse';
import { BIOMETRIC_DEVICES } from '@/modules/aeps/constants/aepsData';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { biometricService } from '@/modules/aeps/services/biometric.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

type Props = NativeStackScreenProps<AepsStackParamList, 'CaptureBio'>;

const CaptureBioScreenComponent = ({ navigation }: Props) => {
  const selectedDevice = useAepsStore(state => state.selectedDevice);
  const rdPackageName = useAepsStore(state => state.rdPackageName);
  const setLastPidData = useAepsStore(state => state.setLastPidData);
  const setSelectedDevice = useAepsStore(state => state.setSelectedDevice);
  const setRdPackageName = useAepsStore(state => state.setRdPackageName);
  const [status, setStatus] = useState('Opening scanner... LED will turn ON');
  const [error, setError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const started = useRef(false);

  const device = useMemo(
    () =>
      BIOMETRIC_DEVICES.find(item => item.id === selectedDevice) ??
      BIOMETRIC_DEVICES[0],
    [selectedDevice],
  );

  const startCapture = useCallback(async () => {
    let deviceType = selectedDevice;
    let packageName = rdPackageName;

    if (!deviceType || !packageName) {
      const cached = await aepsLocalCache.getDevice();
      if (cached) {
        deviceType = cached.deviceType;
        packageName = cached.packageName;
        setSelectedDevice(cached.deviceType);
        setRdPackageName(cached.packageName);
      }
    }

    if (!deviceType) {
      setError('No biometric device selected');
      setCapturing(false);
      navigation.navigate('SelectDevice');
      return;
    }

    setCapturing(true);
    setError(null);
    setStatus('Place finger on device — keep until light turns OFF');

    try {
      const result = await biometricService.capture(deviceType, packageName);
      if (!result.pidData) {
        throw new Error(result.errInfo || 'Fingerprint capture failed');
      }
      setLastPidData(result.pidData);
      navigation.replace('AepsProcessing');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Capture failed. Recheck Morpho/Mantra connection.',
      );
      setStatus('Capture failed');
      setCapturing(false);
    }
  }, [
    navigation,
    rdPackageName,
    selectedDevice,
    setLastPidData,
    setRdPackageName,
    setSelectedDevice,
  ]);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    startCapture();
  }, [startCapture]);

  return (
    <DmtScreen title="Authenticate" onBack={() => navigation.goBack()} scrollable={false}>
      <View style={styles.content}>
        <FingerprintPulse color={device.accent} size={140} />
        <Text style={styles.title}>Please place finger on the biometric device</Text>
        <Text style={styles.copy}>{status}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>Using Registered Device</Text>
          <Text style={[styles.metaDevice, { color: device.accentDark }]}>
            {device.serviceName}
          </Text>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {error ? (
          <View style={styles.retry}>
            <GradientButton
              title="Retry Capture"
              loading={capturing}
              onPress={startCapture}
            />
          </View>
        ) : null}
      </View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  title: {
    marginTop: Spacing['2xl'],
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
  meta: {
    marginTop: Spacing['2xl'],
    alignItems: 'center',
  },
  metaText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.success,
  },
  metaDevice: {
    marginTop: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  error: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
  },
  retry: {
    marginTop: Spacing.lg,
    width: '100%',
  },
});

export const CaptureBioScreen = memo(CaptureBioScreenComponent);
