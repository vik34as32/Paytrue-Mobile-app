import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  DEFAULT_USER,
  DEFAULT_WALLET_BALANCES,
  QUICK_ACTIONS,
} from '@/constants/homeData';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchBiometricStatus } from '@/redux/slices/biometricKycSlice';
import { fetchBalance } from '@/redux/slices/commissionWalletSlice';
import { aepsQueryKeys, queryClient } from '@/lib/queryClient';
import { useAepsWalletBalance } from '@/modules/aeps/hooks/useAepsWalletBalance';
import { fetchProfile } from '@/redux/slices/profileSlice';
import { fetchServiceMaster } from '@/redux/slices/serviceMasterSlice';
import { resolveWalletBalances } from '@/services/wallet.service';
import type {
  QuickActionItem,
  ServiceItem,
  UserProfile,
  WalletBalances,
} from '@/types/home';
import {
  buildPopularServices,
} from '@/utils/homeServices';
import { getDisplayName, getRetailerUserId } from '@/utils/profile';
import type { MerchantBioGate } from '@/services/merchantBiometric.service';

interface UseHomeDashboardResult {
  balances: WalletBalances;
  loadingBalances: boolean;
  user: UserProfile;
  quickActions: QuickActionItem[];
  services: ServiceItem[];
  bioGate: MerchantBioGate;
  bioStatusLabel: string;
  bioMessage: string;
  bioLoading: boolean;
  servicesUnlocked: boolean;
  refreshBalances: () => Promise<void>;
  refreshBiometricStatus: () => Promise<void>;
  refreshServiceMaster: () => Promise<void>;
  onQuickActionPress: (item: QuickActionItem) => void;
  onServicePress: (item: ServiceItem) => void;
  onCompleteBiometric: () => void;
  onViewAllServices: () => void;
  onMenuPress: () => void;
  onNotificationPress: () => void;
  onProfilePress: () => void;
}

export const useHomeDashboard = (
  onStartBiometric?: () => void,
): UseHomeDashboardResult => {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.profile.profile);
  const authUser = useAppSelector(state => state.auth.user);
  const bio = useAppSelector(state => state.biometricKyc);
  const commissionBalance = useAppSelector(
    state => state.commissionWallet.balance,
  );
  const masterServices = useAppSelector(state => state.serviceMaster.services);

  const [balances, setBalances] = useState<WalletBalances>(DEFAULT_WALLET_BALANCES);
  const [loadingBalances, setLoadingBalances] = useState(true);
  const bioFetchedFor = useRef<string | null>(null);
  const aepsWallet = useAepsWalletBalance(true);

  const activeProfile = profile ?? authUser;

  const user = useMemo<UserProfile>(
    () => ({
      name: getDisplayName(activeProfile) || DEFAULT_USER.name,
      unreadNotifications: 0,
    }),
    [activeProfile],
  );

  const services = useMemo(
    () => buildPopularServices(masterServices),
    [masterServices],
  );

  // Keep UI in sync when Redux profile / commission updates — no extra API calls
  useEffect(() => {
    setBalances(
      resolveWalletBalances({
        profile: activeProfile,
        mainWallet: commissionBalance ? commissionBalance.mainWallet : null,
        commissionWallet: commissionBalance
          ? commissionBalance.commissionWallet
          : null,
        aepsWallet: aepsWallet.balance,
      }),
    );
    if (activeProfile || commissionBalance || !aepsWallet.isInitialLoading) {
      setLoadingBalances(false);
    }
  }, [activeProfile, aepsWallet.balance, aepsWallet.isInitialLoading, commissionBalance]);

  const refreshBiometricStatus = useCallback(
    async (options?: { force?: boolean }) => {
      const retailerId = getRetailerUserId(activeProfile);
      if (!retailerId) {
        return;
      }
      // Skip duplicate auto-fetch; force=true always hits merchant/biometric-status
      if (!options?.force && bioFetchedFor.current === retailerId) {
        return;
      }
      bioFetchedFor.current = retailerId;
      await dispatch(fetchBiometricStatus(retailerId));
    },
    [activeProfile, dispatch],
  );

  /**
   * Stable callback — must NOT depend on profile/commission state or
   * useFocusEffect will re-fire in a loop and flood /auth/profile.
   */
  const refreshBalances = useCallback(
    async (options?: { force?: boolean }) => {
      const force = options?.force === true;
      setLoadingBalances(true);
      try {
        // allSettled — ConditionError (cache hit) must not look like a failure
        const jobs: Promise<unknown>[] = [
          dispatch(fetchProfile(force ? { force: true } : undefined)),
          dispatch(fetchBalance(force ? { refresh: true } : undefined)),
        ];
        if (force) {
          jobs.push(
            queryClient.refetchQueries({
              queryKey: aepsQueryKeys.walletBalance(),
            }),
          );
        }
        await Promise.allSettled(jobs);
      } catch {
        Alert.alert('Error', 'Unable to fetch wallet balances.');
      } finally {
        setLoadingBalances(false);
      }
    },
    [dispatch],
  );

  const refreshServiceMaster = useCallback(async () => {
    await dispatch(fetchServiceMaster(false));
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      // Soft refresh — profile thunk skips network if cache is fresh
      void refreshBalances({ force: false });
    }, [refreshBalances]),
  );

  useEffect(() => {
    if (activeProfile) {
      void refreshBiometricStatus();
    }
  }, [activeProfile, refreshBiometricStatus]);

  const servicesUnlocked = bio.status?.servicesUnlocked === true;

  const onQuickActionPress = useCallback((item: QuickActionItem) => {
    Alert.alert(item.label, `${item.label} will open here.`);
  }, []);

  const onServicePress = useCallback((item: ServiceItem) => {
    Alert.alert(
      item.name,
      'This service is listed in Service Master but is not enabled in the app yet.',
    );
  }, []);

  const onCompleteBiometric = useCallback(() => {
    onStartBiometric?.();
  }, [onStartBiometric]);

  const onViewAllServices = useCallback(() => {
    // HomeScreen wires tab navigation to Services; keep hook safe if reused.
  }, []);

  const onMenuPress = useCallback(() => {
    Alert.alert('Menu', 'Side menu will open here.');
  }, []);

  const onNotificationPress = useCallback(() => {
    Alert.alert('Notifications', 'No new notifications.');
  }, []);

  const onProfilePress = useCallback(() => {
    Alert.alert('Profile', 'Profile menu will open here.');
  }, []);

  return {
    balances,
    loadingBalances,
    user,
    quickActions: QUICK_ACTIONS,
    services,
    bioGate: bio.status?.gate ?? 'unknown',
    bioStatusLabel: bio.status?.status ?? (bio.loading ? 'LOADING' : 'UNKNOWN'),
    bioMessage: bio.status?.message || bio.error || '',
    bioLoading: bio.loading,
    servicesUnlocked,
    refreshBalances: () => refreshBalances({ force: true }),
    refreshBiometricStatus: () => refreshBiometricStatus({ force: true }),
    refreshServiceMaster,
    onQuickActionPress,
    onServicePress,
    onCompleteBiometric,
    onViewAllServices,
    onMenuPress,
    onNotificationPress,
    onProfilePress,
  };
};
