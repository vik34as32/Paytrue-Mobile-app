import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { AepsBrandHeader } from '@/modules/aeps/components/AepsBrandHeader';
import { BIOMETRIC_DEVICES } from '@/modules/aeps/constants/aepsData';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { biometricService } from '@/modules/aeps/services/biometric.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

type Props = NativeStackScreenProps<AepsStackParamList, 'DeviceReady'>;

const STEPS = [
  'Keep your registered finger clean and dry',
  'Place finger firmly when scanner light turns ON',
  'Do not remove until authentication completes',
];

const DeviceReadyScreenComponent = ({ navigation }: Props) => {
  const selectedDevice = useAepsStore(state => state.selectedDevice);
  const rdPackageName = useAepsStore(state => state.rdPackageName);
  const setDeviceReady = useAepsStore(state => state.setDeviceReady);
  const setRdPackageName = useAepsStore(state => state.setRdPackageName);
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('Checking RD Service connectivity...');

  const device = useMemo(
    () =>
      BIOMETRIC_DEVICES.find(item => item.id === selectedDevice) ??
      BIOMETRIC_DEVICES[0],
    [selectedDevice],
  );

  const checkDevice = useCallback(async () => {
    if (!selectedDevice) {
      setReady(false);
      setMessage('No device selected');
      setChecking(false);
      return;
    }

    setChecking(true);
    try {
      const status = await biometricService.checkConnectivity(selectedDevice);
      if (status.packageName) {
        setRdPackageName(status.packageName);
      }
      setReady(status.ready);
      setDeviceReady(status.ready);
      setMessage(status.message);
    } catch (error) {
      setReady(false);
      setDeviceReady(false);
      setMessage(
        error instanceof Error ? error.message : 'Device connectivity failed',
      );
    } finally {
      setChecking(false);
    }
  }, [selectedDevice, setDeviceReady, setRdPackageName]);

  useEffect(() => {
    checkDevice();
  }, [checkDevice]);

  return (
    <LinearGradient
      colors={[Colors.aepsNavy, Colors.aepsNavyMid]}
      style={styles.root}>
      <AepsBrandHeader
        badge="AEPS"
        rightLabel={`Using: ${device.name}`}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.dot,
              { backgroundColor: ready ? device.accent : Colors.helpIcon },
            ]}
          />
          <Text style={styles.statusText}>
            {checking
              ? 'Checking Device...'
              : ready
                ? 'Device Connected'
                : 'Device Not Ready'}
          </Text>
        </View>

        <View style={styles.deviceStage}>
          <View style={[styles.deviceCard, { borderColor: device.accent }]}>
            {checking ? (
              <ActivityIndicator color={device.accent} size="large" />
            ) : (
              <MaterialCommunityIcons
                name="fingerprint"
                size={54}
                color={device.accent}
              />
            )}
          </View>
          {ready ? (
            <View style={[styles.checkBadge, { backgroundColor: device.accent }]}>
              <MaterialCommunityIcons name="check" size={18} color={Colors.white} />
            </View>
          ) : null}
        </View>

        <Text style={styles.deviceName}>{device.serviceName}</Text>
        <Text style={styles.readyCopy}>{message}</Text>

        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>Quick Instructions</Text>
          {STEPS.map((step, index) => (
            <View key={step} style={styles.stepRow}>
              <View style={[styles.stepIndex, { backgroundColor: device.accent }]}>
                <Text style={styles.stepIndexText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.deviceId}>
          Package: {rdPackageName || 'Detecting...'}
        </Text>
      </View>

      <View style={styles.cta}>
        <GradientButton
          title="Recheck Connectivity"
          onPress={checkDevice}
          loading={checking}
          style={styles.secondaryCta}
        />
        <GradientButton
          title="Start Authentication"
          disabled={!ready || checking}
          onPress={() => navigation.navigate('PlaceFinger')}
        />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  deviceStage: {
    marginBottom: Spacing.lg,
  },
  deviceCard: {
    width: 140,
    height: 140,
    borderRadius: 32,
    backgroundColor: Colors.white,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.aepsNavy,
  },
  deviceName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  readyCopy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
    paddingHorizontal: Spacing.sm,
  },
  stepsCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
  },
  stepsTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  stepIndex: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  stepIndexText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: Colors.white,
  },
  stepText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 18,
  },
  deviceId: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
  },
  cta: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['2xl'],
    gap: Spacing.md,
  },
  secondaryCta: {
    opacity: 0.95,
  },
});

export const DeviceReadyScreen = memo(DeviceReadyScreenComponent);
