import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { AepsBrandHeader } from '@/modules/aeps/components/AepsBrandHeader';
import { DeviceCard } from '@/modules/aeps/components/DeviceCard';
import { BIOMETRIC_DEVICES } from '@/modules/aeps/constants/aepsData';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { biometricService } from '@/modules/aeps/services/biometric.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import type { BiometricDeviceType } from '@/modules/aeps/types';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

type Props = NativeStackScreenProps<AepsStackParamList, 'SelectDevice'>;

type InstallMap = Record<BiometricDeviceType, { installed: boolean; packageName: string | null }>;

const SelectDeviceScreenComponent = ({ navigation, route }: Props) => {
  const setProvider = useAepsStore(state => state.setProvider);
  const setSelectedDevice = useAepsStore(state => state.setSelectedDevice);
  const setRdPackageName = useAepsStore(state => state.setRdPackageName);
  const provider = useAepsStore(state => state.provider);
  const [deviceId, setDeviceId] = useState<BiometricDeviceType>('morpho');
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [installMap, setInstallMap] = useState<InstallMap>({
    morpho: { installed: false, packageName: null },
    mantra: { installed: false, packageName: null },
  });

  useEffect(() => {
    if (route.params?.provider) {
      setProvider(route.params.provider);
    }
  }, [route.params?.provider, setProvider]);

  const refreshInstallStatus = useCallback(async () => {
    setChecking(true);
    setError(null);
    try {
      const morphoPkg = await biometricService.resolvePackage('morpho');
      const mantraPkg = await biometricService.resolvePackage('mantra');
      setInstallMap({
        morpho: { installed: Boolean(morphoPkg), packageName: morphoPkg },
        mantra: { installed: Boolean(mantraPkg), packageName: mantraPkg },
      });
      if (morphoPkg) {
        setDeviceId('morpho');
      } else if (mantraPkg) {
        setDeviceId('mantra');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to detect RD apps');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    refreshInstallStatus();
  }, [refreshInstallStatus]);

  const selected = useMemo(
    () => BIOMETRIC_DEVICES.find(item => item.id === deviceId),
    [deviceId],
  );

  const selectedInstalled = installMap[deviceId]?.installed;

  const onContinue = async () => {
    setBusy(true);
    setError(null);
    try {
      const status = await biometricService.checkConnectivity(deviceId);
      if (!status.installed || !status.packageName) {
        setError(status.message);
        return;
      }
      setSelectedDevice(deviceId);
      setRdPackageName(status.packageName);
      await aepsLocalCache.setDevice({
        deviceType: deviceId,
        packageName: status.packageName,
      });
      navigation.navigate('DeviceReady');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connectivity check failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient
      colors={[Colors.aepsNavy, Colors.aepsNavyMid, Colors.darkBlue]}
      style={styles.root}>
      <AepsBrandHeader
        badge="AEPS"
        onBack={() => navigation.getParent()?.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.title}>Biometric Login</Text>
        <Text style={styles.subtitle}>
          Select Morpho or Mantra RD Service. Connect scanner via USB/OTG — LED
          turns on during capture. Provider:{' '}
          {provider === 'icici' ? 'ICICI' : 'NSDL'}
        </Text>

        {checking ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={Colors.white} />
            <Text style={styles.loadingText}>Detecting RD Service apps...</Text>
          </View>
        ) : (
          BIOMETRIC_DEVICES.map(device => {
            const status = installMap[device.id];
            return (
              <View key={device.id}>
                <DeviceCard
                  device={device}
                  selected={deviceId === device.id}
                  onPress={() => setDeviceId(device.id)}
                />
                <View style={styles.statusChip}>
                  <MaterialCommunityIcons
                    name={status.installed ? 'check-circle' : 'alert-circle'}
                    size={14}
                    color={status.installed ? Colors.aepsMorpho : Colors.helpIcon}
                  />
                  <Text style={styles.statusText}>
                    {status.installed
                      ? `Installed · ${status.packageName}`
                      : 'App not installed on this phone'}
                  </Text>
                </View>
              </View>
            );
          })
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.footerNotes}>
          <View style={styles.noteItem}>
            <MaterialCommunityIcons
              name="usb"
              size={16}
              color={Colors.softBlueDeep}
            />
            <Text style={styles.noteText}>
              Connect fingerprint device with OTG before capture
            </Text>
          </View>
          <View style={styles.noteItem}>
            <MaterialCommunityIcons
              name="lightbulb-on-outline"
              size={16}
              color={Colors.aepsMorpho}
            />
            <Text style={styles.noteText}>
              Scanner light turns ON when capture starts
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.cta}>
        <GradientButton
          title={busy ? 'Checking Device...' : 'Continue'}
          loading={busy}
          disabled={checking || !selectedInstalled}
          onPress={onContinue}
          style={selected ? { shadowColor: selected.accent } : undefined}
        />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  loadingText: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
    paddingHorizontal: 4,
  },
  statusText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  error: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: '#FCA5A5',
    marginBottom: Spacing.md,
  },
  footerNotes: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  noteText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  cta: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
});

export const SelectDeviceScreen = memo(SelectDeviceScreenComponent);
