import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { AepsBrandHeader } from '@/modules/aeps/components/AepsBrandHeader';
import { FingerprintPulse } from '@/modules/aeps/components/FingerprintPulse';
import { BIOMETRIC_DEVICES } from '@/modules/aeps/constants/aepsData';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { aepsService } from '@/modules/aeps/services/aeps.service';
import { biometricService } from '@/modules/aeps/services/biometric.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { persistAepsLoginReferenceKey } from '@/modules/aeps/utils/resolveMerchantReferenceKey';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { getKycInfo } from '@/modules/profile/utils/profileDetails';
import { getGeoPoint } from '@/modules/dmt/utils/location';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { useAppSelector } from '@/redux/hooks';

type Props = NativeStackScreenProps<AepsStackParamList, 'PlaceFinger'>;

const PlaceFingerScreenComponent = ({ navigation }: Props) => {
  const selectedDevice = useAepsStore(state => state.selectedDevice);
  const rdPackageName = useAepsStore(state => state.rdPackageName);
  const retailer = useAepsStore(state => state.retailer);
  const setLastPidData = useAepsStore(state => state.setLastPidData);
  const setRetailer = useAepsStore(state => state.setRetailer);
  const setAuthenticated = useAepsStore(state => state.setAuthenticated);
  const setMerchantReferenceKey = useAepsStore(
    state => state.setMerchantReferenceKey,
  );
  const profile = useAppSelector(state => state.profile.profile);
  const authUser = useAppSelector(state => state.auth.user);

  const [status, setStatus] = useState('Ready for merchant daily login');
  const [error, setError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [deviceConnected, setDeviceConnected] = useState(false);
  const [latitude, setLatitude] = useState('Fetching…');
  const [longitude, setLongitude] = useState('Fetching…');
  const [geoReady, setGeoReady] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const device = useMemo(
    () =>
      BIOMETRIC_DEVICES.find(item => item.id === selectedDevice) ??
      BIOMETRIC_DEVICES[0],
    [selectedDevice],
  );

  const merchantAadhaar = useMemo(() => {
    const kyc = getKycInfo(profile ?? authUser);
    const digits = (kyc.aadhaarNumber || '').replace(/\D/g, '');
    return digits.length === 12 ? digits : undefined;
  }, [authUser, profile]);

  const refreshGeo = useCallback(async () => {
    setGeoReady(false);
    setGeoError(null);
    setLatitude('Fetching…');
    setLongitude('Fetching…');
    try {
      const geo = await getGeoPoint();
      setLatitude(geo.latitude);
      setLongitude(geo.longitude);
      setGeoReady(true);
      return geo;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to fetch current location';
      setLatitude('—');
      setLongitude('—');
      setGeoReady(false);
      setGeoError(message);
      throw err;
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await refreshGeo();
      } catch {
        if (!alive) {
          return;
        }
      }

      if (!selectedDevice) {
        setDeviceConnected(false);
        return;
      }
      try {
        const conn = await biometricService.checkConnectivity(selectedDevice);
        if (!alive) {
          return;
        }
        setDeviceConnected(Boolean(conn.installed && conn.packageName));
      } catch {
        if (alive) {
          setDeviceConnected(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [refreshGeo, selectedDevice]);

  const onLogin = useCallback(async () => {
    if (!selectedDevice) {
      setError('No biometric device selected');
      return;
    }
    if (!merchantAadhaar) {
      setError(
        'Merchant Aadhaar not found on profile. Complete KYC, then try AEPS login again.',
      );
      return;
    }

    setCapturing(true);
    setError(null);
    setStatus('Opening RD Service — place finger on scanner');

    try {
      setStatus('Fetching current location…');
      const geo = await refreshGeo();

      const result = await biometricService.capture(
        selectedDevice,
        rdPackageName,
      );
      if (!result.pidData) {
        throw new Error(result.errInfo || 'Fingerprint capture failed');
      }
      setLastPidData(result.pidData);

      setStatus('Submitting daily AEPS login…');
      const login = await aepsService.login(
        result.pidData,
        merchantAadhaar,
        geo,
      );
      setRetailer(aepsService.mergeRetailer(retailer, login.retailer));
      const savedKey =
        login.referenceKey ||
        (await persistAepsLoginReferenceKey(login.raw, login.referenceKey));
      if (savedKey) {
        setMerchantReferenceKey(savedKey);
      }
      setAuthenticated(true);
      if (selectedDevice && rdPackageName) {
        await aepsLocalCache.setDevice({
          deviceType: selectedDevice,
          packageName: rdPackageName,
        });
      }
      setStatus('Login successful');
      navigation.replace('BiometricSuccess');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Capture failed. Check OTG connection and try again.',
      );
      setStatus('Login failed');
      setCapturing(false);
    }
  }, [
    refreshGeo,
    merchantAadhaar,
    navigation,
    rdPackageName,
    retailer,
    selectedDevice,
    setAuthenticated,
    setLastPidData,
    setMerchantReferenceKey,
    setRetailer,
  ]);

  return (
    <LinearGradient
      colors={[Colors.aepsNavy, Colors.aepsNavyMid]}
      style={styles.root}>
      <AepsBrandHeader
        badge="AEPS"
        rightLabel={device.serviceName}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.title}>Merchant Login</Text>
        <Text style={styles.subtitle}>Daily biometric authentication</Text>

        <FingerprintPulse color={device.accent} size={140} />

        <View style={styles.infoCard}>
          <InfoRow
            icon="fingerprint"
            label="Capture Device"
            value={
              deviceConnected
                ? `${device.name} · Connected`
                : `${device.name} · Checking…`
            }
            ok={deviceConnected}
          />
          <InfoRow icon="crosshairs-gps" label="Latitude" value={latitude} ok={geoReady} />
          <InfoRow icon="crosshairs-gps" label="Longitude" value={longitude} ok={geoReady} />
        </View>

        <Text style={styles.status}>{status}</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {geoError ? <Text style={styles.error}>{geoError}</Text> : null}

        <GradientButton
          title={
            capturing
              ? 'Authenticating…'
              : geoReady
                ? 'Login'
                : 'Retry Location'
          }
          loading={capturing}
          disabled={capturing}
          onPress={() => {
            if (!geoReady) {
              void refreshGeo().catch(() => undefined);
              return;
            }
            void onLogin();
          }}
          style={styles.loginBtn}
        />
      </View>
    </LinearGradient>
  );
};

const InfoRow = ({
  icon,
  label,
  value,
  ok,
}: {
  icon: string;
  label: string;
  value: string;
  ok?: boolean;
}) => (
  <View style={styles.infoRow}>
    <MaterialCommunityIcons
      name={icon as 'fingerprint'}
      size={18}
      color={ok === false ? Colors.warning : Colors.primary}
    />
    <View style={styles.infoText}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    paddingTop: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: Colors.white,
  },
  subtitle: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  infoCard: {
    width: '100%',
    marginTop: Spacing['2xl'],
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    gap: Spacing.md,
    ...Shadow.soft,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  infoText: { flex: 1 },
  infoLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.55)',
  },
  infoValue: {
    marginTop: 2,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  status: {
    marginTop: Spacing.xl,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  error: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: '#FCA5A5',
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
  },
  loginBtn: {
    marginTop: Spacing.xl,
    width: '100%',
  },
});

export const PlaceFingerScreen = memo(PlaceFingerScreenComponent);
