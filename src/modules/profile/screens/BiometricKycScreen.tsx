import React, { memo, useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchBiometricStatus } from '@/redux/slices/biometricKycSlice';
import { getRetailerUserId } from '@/utils/profile';

type Props = NativeStackScreenProps<ProfileStackParamList, 'BiometricKyc'>;

type RootNav = CompositeNavigationProp<
  NativeStackNavigationProp<ProfileStackParamList, 'BiometricKyc'>,
  CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList>,
    NativeStackNavigationProp<RootStackParamList>
  >
>;

const StatusRow = ({
  label,
  value,
  ok,
}: {
  label: string;
  value: string;
  ok?: boolean;
}) => (
  <View style={styles.statusRow}>
    <Text style={styles.statusLabel}>{label}</Text>
    <View
      style={[
        styles.pill,
        { backgroundColor: ok ? Colors.secureBg : Colors.helpBg },
      ]}>
      <Text
        style={[
          styles.pillText,
          { color: ok ? Colors.successDark : Colors.helpIcon },
        ]}>
        {value}
      </Text>
    </View>
  </View>
);

const BiometricKycScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const authUser = useAppSelector(state => state.auth.user);
  const profile = useAppSelector(state => state.profile.profile);
  const user = profile ?? authUser;
  const { status, loading, error } = useAppSelector(state => state.biometricKyc);

  useEffect(() => {
    const retailerId = getRetailerUserId(user);
    if (retailerId) {
      dispatch(fetchBiometricStatus(retailerId));
    }
  }, [dispatch, user?.id]);

  const onRetry = useCallback(() => {
    const retailerId = getRetailerUserId(user);
    if (retailerId) {
      dispatch(fetchBiometricStatus(retailerId));
    }
  }, [dispatch, user]);

  const onStart = useCallback(() => {
    const parent = navigation.getParent();
    const root = parent?.getParent() ?? parent;
    if (root && 'navigate' in root) {
      (root as { navigate: (name: 'MerchantBiometric') => void }).navigate(
        'MerchantBiometric',
      );
      return;
    }
    (navigation as unknown as RootNav).navigate('MerchantBiometric');
  }, [navigation]);

  const approved = String(status?.status || '')
    .toUpperCase()
    .includes('APPROVED');
  const pending =
    String(status?.status || '')
      .toUpperCase()
      .includes('PENDING') || status?.gate === 'approval_pending';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={Colors.heading}
          />
        </Pressable>
        <Text style={styles.title}>Biometric KYC</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: Spacing.lg,
          paddingBottom: insets.bottom + Spacing['4xl'],
        }}>
        <View style={[styles.hero, Shadow.soft]}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons
              name="fingerprint"
              size={36}
              color={Colors.primary}
            />
          </View>
          <Text style={styles.heroTitle}>
            {approved
              ? 'Biometric Approved'
              : pending
                ? 'Biometric Pending'
                : 'Complete Biometric KYC'}
          </Text>
          <Text style={styles.heroSub}>
            {status?.message ||
              'Verify your identity with fingerprint or face authentication to unlock services.'}
          </Text>
        </View>

        {loading && !status ? (
          <ActivityIndicator color={Colors.primary} style={styles.loader} />
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={onRetry}>
              <Text style={styles.retry}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.card, Shadow.card]}>
          <StatusRow
            label="KYC Progress"
            value={status?.status || 'UNKNOWN'}
            ok={approved}
          />
          <StatusRow
            label="Fingerprint Status"
            value={
              approved ? 'VERIFIED' : pending ? 'UNDER REVIEW' : 'REQUIRED'
            }
            ok={approved}
          />
          <StatusRow
            label="Face Authentication"
            value={
              status?.isFaceAuthAvailable ? 'AVAILABLE' : 'NOT AVAILABLE'
            }
            ok={Boolean(status?.isFaceAuthAvailable)}
          />
          <StatusRow
            label="Services Unlocked"
            value={status?.servicesUnlocked ? 'YES' : 'NO'}
            ok={Boolean(status?.servicesUnlocked)}
          />
        </View>

        {!approved ? (
          <Button
            title={pending ? 'Retry Biometric' : 'Start Biometric'}
            onPress={onStart}
            showArrow={false}
            style={styles.cta}
          />
        ) : null}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.homeBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  spacer: { width: 24 },
  hero: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
    textAlign: 'center',
  },
  heroSub: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 20,
  },
  loader: { marginVertical: Spacing.lg },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  retry: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  statusLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  pill: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  pillText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  cta: { marginTop: Spacing.xl },
});

export const BiometricKycScreen = memo(BiometricKycScreenComponent);
