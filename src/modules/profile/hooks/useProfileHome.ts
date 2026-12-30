import { useCallback, useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchBalance } from '@/redux/slices/commissionWalletSlice';
import { fetchBiometricStatus } from '@/redux/slices/biometricKycSlice';
import { fetchProfile } from '@/redux/slices/profileSlice';
import { useAepsWalletBalance } from '@/modules/aeps/hooks/useAepsWalletBalance';
import { resolveWalletBalances } from '@/services/wallet.service';
import {
  getDisplayName,
  getKycStatus,
  getProfilePhoto,
  getRetailerUserId,
} from '@/utils/profile';
import {
  getUserCode,
  isBiometricApproved,
} from '@/modules/profile/utils/profileDetails';

export const useProfileHome = () => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector(state => state.auth.user);
  const { profile, status, error } = useAppSelector(state => state.profile);
  const commissionBalance = useAppSelector(
    state => state.commissionWallet.balance,
  );
  const bioStatus = useAppSelector(state => state.biometricKyc.status);

  const user = profile ?? authUser;
  const loading = status === 'loading' && !user;
  const refreshing = status === 'loading' && Boolean(user);

  const aepsWallet = useAepsWalletBalance(true);

  const wallets = useMemo(
    () =>
      resolveWalletBalances({
        profile: user,
        mainWallet: commissionBalance ? commissionBalance.mainWallet : null,
        commissionWallet: commissionBalance
          ? commissionBalance.commissionWallet
          : null,
        aepsWallet: aepsWallet.balance,
      }),
    [user, commissionBalance, aepsWallet.balance],
  );

  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchBalance());
  }, [dispatch]);

  useEffect(() => {
    const retailerId = getRetailerUserId(user);
    if (retailerId) {
      dispatch(fetchBiometricStatus(retailerId));
    }
  }, [dispatch, user?.id]);

  const refresh = useCallback(() => {
    dispatch(fetchProfile({ force: true }));
    dispatch(fetchBalance({ refresh: true }));
    const retailerId = getRetailerUserId(user);
    if (retailerId) {
      dispatch(fetchBiometricStatus(retailerId));
    }
  }, [dispatch, user]);

  const biometricApproved = isBiometricApproved(bioStatus?.status, user);

  return {
    user,
    loading,
    refreshing,
    error,
    name: getDisplayName(user),
    retailerId: getUserCode(user),
    photo: getProfilePhoto(user),
    kycStatus: getKycStatus(user),
    walletBalance: wallets.mainWallet,
    commissionBalance: wallets.paytrueWallet,
    aepsBalance: wallets.aepsWallet,
    biometricApproved,
    bioStatus,
    refresh,
  };
};
