import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { AepsBrandHeader } from '@/modules/aeps/components/AepsBrandHeader';
import { aepsQueryKeys, queryClient } from '@/lib/queryClient';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { aepsService } from '@/modules/aeps/services/aeps.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchBiometricStatus } from '@/redux/slices/biometricKycSlice';
import { getRetailerUserId } from '@/utils/profile';

type Props = NativeStackScreenProps<AepsStackParamList, 'AepsGate'>;

/**
 * Entry gate: GET /api/v1/aeps/health
 * dailyLogin.isLoggedIn → Dashboard
 * else → Daily Login (Select Device)
 */
const AepsGateScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.profile.profile);
  const authUser = useAppSelector(state => state.auth.user);
  const bioStatus = useAppSelector(state => state.biometricKyc.status);
  const setAuthenticated = useAepsStore(state => state.setAuthenticated);
  const setHealthMessage = useAepsStore(state => state.setHealthMessage);
  const setSelectedDevice = useAepsStore(state => state.setSelectedDevice);
  const setRdPackageName = useAepsStore(state => state.setRdPackageName);
  const setMerchantReferenceKey = useAepsStore(
    state => state.setMerchantReferenceKey,
  );
  const [error, setError] = useState<string | null>(null);
  const [bioBlocked, setBioBlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const started = useRef(false);

  const restoreDevice = useCallback(async () => {
    const cached = await aepsLocalCache.getDevice();
    if (cached?.deviceType && cached.packageName) {
      setSelectedDevice(cached.deviceType);
      setRdPackageName(cached.packageName);
    }
    const merchantKey = await aepsLocalCache.getMerchantReferenceKey();
    if (merchantKey) {
      setMerchantReferenceKey(merchantKey);
    }
  }, [setMerchantReferenceKey, setRdPackageName, setSelectedDevice]);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    setBioBlocked(false);
    try {
      await restoreDevice();
      const retailerId = getRetailerUserId(profile) || getRetailerUserId(authUser);
      let latestBio = bioStatus;
      if (retailerId) {
        try {
          latestBio = await dispatch(fetchBiometricStatus(retailerId)).unwrap();
        } catch {
          latestBio = bioStatus;
        }
      }
      if (latestBio && latestBio.gate !== 'approved') {
        setBioBlocked(true);
        setLoading(false);
        setError(
          latestBio.gate === 'needs_outlet_register'
            ? 'Complete InstantPay outlet registration and biometric KYC before using AEPS.'
            : latestBio.gate === 'approval_pending'
              ? 'InstantPay biometric is under review. AEPS unlocks after approval.'
              : 'Complete InstantPay biometric KYC before using AEPS.',
        );
        return;
      }
      const health = await aepsService.getHealthStatus();
      queryClient.setQueryData(aepsQueryKeys.health(), health);
      setHealthMessage(health.message);
      if (health.referenceKey) {
        setMerchantReferenceKey(health.referenceKey);
        await aepsLocalCache.setMerchantReferenceKey(health.referenceKey);
      }
      if (health.isLoggedIn) {
        setAuthenticated(true);
        navigation.replace('AepsDashboard');
        return;
      }
      setAuthenticated(false);
      navigation.replace('SelectDevice');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to check AEPS health. Check network and retry.',
      );
      setLoading(false);
    }
  }, [
    authUser,
    bioStatus,
    dispatch,
    navigation,
    profile,
    restoreDevice,
    setAuthenticated,
    setHealthMessage,
    setMerchantReferenceKey,
  ]);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    run();
  }, [run]);

  return (
    <LinearGradient
      colors={[Colors.aepsNavy, Colors.aepsNavyMid]}
      style={styles.root}>
      <AepsBrandHeader
        badge="AEPS"
        onBack={() => navigation.getParent()?.goBack()}
      />
      <View style={styles.content}>
        {loading ? (
          <>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.title}>Checking AEPS session…</Text>
            <Text style={styles.copy}>
              Verifying daily login status with PayTrue servers.
            </Text>
          </>
        ) : (
          <>
            <MaterialCommunityIcons
              name={bioBlocked ? 'fingerprint' : 'cloud-off-outline'}
              size={48}
              color="#FCA5A5"
            />
            <Text style={styles.title}>
              {bioBlocked ? 'InstantPay biometric required' : 'Unable to reach AEPS'}
            </Text>
            <Text style={styles.copy}>{error}</Text>
            {bioBlocked ? (
              <GradientButton
                title="Complete InstantPay Biometric"
                onPress={() =>
                  navigation.getParent()?.navigate('MerchantBiometric')
                }
                style={styles.retry}
              />
            ) : (
              <GradientButton title="Retry" onPress={run} style={styles.retry} />
            )}
            {!bioBlocked ? (
              <Pressable
                onPress={() => navigation.replace('SelectDevice')}
                style={styles.fallback}>
                <Text style={styles.fallbackText}>Continue to Daily Login</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  title: {
    marginTop: Spacing.xl,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
    textAlign: 'center',
  },
  copy: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    lineHeight: 22,
  },
  retry: {
    marginTop: Spacing.xl,
    width: '100%',
    borderRadius: Radius.xl,
  },
  fallback: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
  },
  fallbackText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
});

export const AepsGateScreen = memo(AepsGateScreenComponent);
