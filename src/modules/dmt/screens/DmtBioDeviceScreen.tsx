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
import { ProgressStepper } from '@/modules/dmt/components/ProgressStepper';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { DMT_STEPS, stepIndex } from '@/modules/dmt/types';

type Props = NativeStackScreenProps<DmtStackParamList, 'DmtBioDevice'>;

type InstallMap = Record<
  BiometricDeviceType,
  { installed: boolean; packageName: string | null }
>;

const DmtBioDeviceScreenComponent = ({ navigation }: Props) => {
  const kycStatus = useDmtStore(state => state.kycStatus);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const showToast = useDmtStore(state => state.showToast);
  const [deviceId, setDeviceId] = useState<BiometricDeviceType>('morpho');
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [installMap, setInstallMap] = useState<InstallMap>({
    morpho: { installed: false, packageName: null },
    mantra: { installed: false, packageName: null },
  });

  useEffect(() => {
    setWorkflowStep('biometric');
  }, [setWorkflowStep]);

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
  }, [refresh]);

  const anyInstalled = installMap.morpho.installed || installMap.mantra.installed;
  const bothInstalled = installMap.morpho.installed && installMap.mantra.installed;

  const selected = useMemo(
    () => BIOMETRIC_DEVICES.find(item => item.id === deviceId),
    [deviceId],
  );

  const onContinue = async () => {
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
      navigation.navigate('DmtBioCapture', {
        deviceType: deviceId,
        packageName: status.packageName,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Device check failed';
      setError(message);
      showToast(message);
    }
  };

  return (
    <DmtScreen
      title="Biometric Authentication"
      subtitle={`KYC status: ${kycStatus || 'Pending'}`}
      onBack={() => navigation.goBack()}
      footer={
        anyInstalled ? (
          <GradientButton title="Continue" onPress={onContinue} />
        ) : (
          <GradientButton title="Retry Detection" onPress={refresh} />
        )
      }>
      <ProgressStepper steps={[...DMT_STEPS]} currentStep={stepIndex('biometric')} />

      <DmtCard>
        <Text style={styles.heading}>Select RD Device</Text>
        <Text style={styles.copy}>
          Morpho and Mantra are both supported. App auto-detects installed RD Service.
        </Text>

        {checking ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: 24 }} />
        ) : (
          <View style={styles.list}>
            {BIOMETRIC_DEVICES.map(device => {
              const installed = installMap[device.id]?.installed;
              const active = deviceId === device.id;
              const disabled = bothInstalled ? false : !installed;
              return (
                <Pressable
                  key={device.id}
                  disabled={disabled && !installed}
                  onPress={() => installed && setDeviceId(device.id)}
                  style={[
                    styles.deviceCard,
                    active && installed && styles.deviceActive,
                    !installed && styles.deviceDisabled,
                  ]}>
                  <View
                    style={[styles.icon, { backgroundColor: `${device.accent}22` }]}>
                    <MaterialCommunityIcons
                      name="fingerprint"
                      size={26}
                      color={device.accent}
                    />
                  </View>
                  <View style={styles.meta}>
                    <Text style={styles.deviceName}>{device.name}</Text>
                    <Text style={styles.deviceStatus}>
                      {installed ? 'RD Service detected' : 'Not installed'}
                    </Text>
                  </View>
                  {installed ? (
                    <MaterialCommunityIcons
                      name={active ? 'check-circle' : 'circle-outline'}
                      size={22}
                      color={active ? Colors.primary : Colors.tabInactive}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}

        {error ? (
          <View style={styles.errorBox}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={22}
              color={Colors.danger}
            />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {selected && installMap[selected.id]?.installed ? (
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
  list: {
    gap: Spacing.md,
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.card,
    padding: Spacing.md,
    backgroundColor: Colors.white,
  },
  deviceActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.softBlue,
  },
  deviceDisabled: {
    opacity: 0.55,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    marginHorizontal: Spacing.md,
  },
  deviceName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  deviceStatus: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  errorBox: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#FEF2F2',
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    lineHeight: 20,
  },
  hint: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
});

export const DmtBioDeviceScreen = memo(DmtBioDeviceScreenComponent);
