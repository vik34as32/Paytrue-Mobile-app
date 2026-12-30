import type { AuthUser } from '@/types/api';
import type { WalletBalances } from '@/types/home';
import {
  getAepsWallet,
  getCommissionWallet,
  getWalletBalance,
} from '@/utils/profile';

export interface WalletBalanceSource {
  profile?: AuthUser | null;
  mainWallet?: number | null;
  commissionWallet?: number | null;
  aepsWallet?: number | null;
}

const asFinite = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  return null;
};

/**
 * Prefer profile `wallets[]` (MAIN / COMMISSION) from /auth/profile.
 * Commission-wallet API values override when present and non-stale.
 */
export const resolveWalletBalances = (
  source: WalletBalanceSource = {},
): WalletBalances => {
  const profileMain = getWalletBalance(source.profile);
  const profileCommission = getCommissionWallet(source.profile);
  const profileAeps = getAepsWallet(source.profile);

  const apiMain = asFinite(source.mainWallet);
  const apiCommission = asFinite(source.commissionWallet);
  const apiAeps = asFinite(source.aepsWallet);

  // Main: profile wallets[] is authoritative when API main is null/0 with funds in profile
  let mainWallet = profileMain;
  if (apiMain !== null && !(apiMain === 0 && profileMain > 0)) {
    mainWallet = apiMain;
  }

  let paytrueWallet = profileCommission;
  if (apiCommission !== null && !(apiCommission === 0 && profileCommission > 0)) {
    paytrueWallet = apiCommission;
  }

  let aepsWallet = profileAeps;
  if (apiAeps !== null && !(apiAeps === 0 && profileAeps > 0)) {
    aepsWallet = apiAeps;
  }

  return { mainWallet, paytrueWallet, aepsWallet };
};

export const fetchWalletBalances = async (
  source: WalletBalanceSource = {},
): Promise<WalletBalances> => resolveWalletBalances(source);
