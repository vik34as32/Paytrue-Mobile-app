import { showToast } from '@/components/common/AppToast';
import {
  aepsQueryKeys,
  dmtQueryKeys,
  profileQueryKeys,
  queryClient,
  upiAtmQueryKeys,
} from '@/lib/queryClient';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { fetchBalance } from '@/redux/slices/commissionWalletSlice';
import { fetchProfile } from '@/redux/slices/profileSlice';
import { fetchWalletLedger } from '@/redux/slices/walletLedgerSlice';
import { store } from '@/redux/store';
import { getAepsWalletBalance } from '@/services/wallet/getAepsWalletBalance';
import { getWalletBalance } from '@/utils/profile';

export type RefreshUserProfileOptions = {
  /** Also fetch AEPS wallet and sync Zustand / React Query. */
  includeAepsWallet?: boolean;
  /** Refresh wallet ledger list (default true). */
  includeLedger?: boolean;
  /** Invalidate DMT react-query caches. */
  invalidateDmt?: boolean;
  /** Invalidate UPI ATM react-query caches. */
  invalidateUpiAtm?: boolean;
  /** Skip error toast (caller handles UX). */
  silent?: boolean;
};

/** In-flight promise — concurrent callers share one refresh. */
let inFlight: Promise<boolean> | null = null;

const isHardFailure = (action: unknown): boolean => {
  if (!action || typeof action !== 'object') {
    return false;
  }
  const typed = action as {
    type?: string;
    meta?: { condition?: boolean; aborted?: boolean };
  };
  if (!typed.type?.endsWith('/rejected')) {
    return false;
  }
  if (typed.meta?.condition || typed.meta?.aborted) {
    return false;
  }
  return true;
};

const syncLocalWalletCaches = () => {
  const profile = store.getState().profile.profile;
  const commission = store.getState().commissionWallet.balance;
  const main =
    typeof commission?.mainWallet === 'number' &&
    Number.isFinite(commission.mainWallet)
      ? commission.mainWallet
      : getWalletBalance(profile);
  if (Number.isFinite(main)) {
    useDmtStore.getState().setWalletBalance(main);
  }
};

const refreshAepsWallet = async () => {
  try {
    const data = await getAepsWalletBalance();
    const balance = Number.isFinite(data.balance) ? data.balance : 0;
    useAepsStore.getState().setWalletBalance(balance);
    queryClient.setQueryData(aepsQueryKeys.walletBalance(), data);
  } catch {
    // Keep existing AEPS wallet balance
  }
};

/**
 * Call Profile + commission balance APIs and push results into Redux/Zustand
 * so Home, Wallet, Commission, AEPS, and Profile screens update immediately
 * after a successful transaction — no logout / restart / pull-to-refresh.
 *
 * Concurrent calls are coalesced into a single in-flight request.
 */
export const refreshUserProfile = async (
  options: RefreshUserProfileOptions = {},
): Promise<boolean> => {
  if (inFlight) {
    return inFlight;
  }

  const {
    includeAepsWallet = false,
    includeLedger = true,
    invalidateDmt = false,
    invalidateUpiAtm = false,
    silent = false,
  } = options;

  inFlight = (async () => {
    try {
      // Profile first so commission balance can read updated main wallet
      const profileAction = await store.dispatch(fetchProfile({ force: true }));
      const balanceAction = await store.dispatch(
        fetchBalance({ refresh: true }),
      );

      const extras: Promise<unknown>[] = [];
      if (includeLedger) {
        extras.push(store.dispatch(fetchWalletLedger({ refresh: true })));
      }
      if (includeAepsWallet) {
        extras.push(refreshAepsWallet());
      }
      if (invalidateDmt) {
        extras.push(
          queryClient.invalidateQueries({ queryKey: dmtQueryKeys.all }),
        );
      }
      if (invalidateUpiAtm) {
        extras.push(
          queryClient.invalidateQueries({ queryKey: upiAtmQueryKeys.all }),
        );
      }
      extras.push(
        queryClient.invalidateQueries({ queryKey: profileQueryKeys.all }),
      );

      await Promise.allSettled(extras);

      syncLocalWalletCaches();

      const profileFailed = isHardFailure(profileAction);
      const balanceFailed = isHardFailure(balanceAction);

      if (profileFailed && balanceFailed) {
        if (!silent) {
          showToast('Unable to refresh wallet. Pull to refresh.', 'error');
        }
        return false;
      }

      // Partial failure — keep whatever we have; nudge once if profile failed
      if (profileFailed && !silent) {
        showToast('Unable to refresh wallet. Pull to refresh.', 'error');
        return false;
      }

      return true;
    } catch {
      if (!silent) {
        showToast('Unable to refresh wallet. Pull to refresh.', 'error');
      }
      return false;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
};

/** True while a shared refresh is running (for tests / UI guards). */
export const isRefreshingUserProfile = (): boolean => inFlight !== null;
