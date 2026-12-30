import { formatINR } from '@/utils/currency';
import type { AuthUser } from '@/types/api';

const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
};

const pickNumber = (...values: unknown[]): number | null => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return null;
};

export const getDisplayName = (user?: AuthUser | null): string => {
  if (!user) {
    return 'Retailer';
  }
  const full = pickString(
    user.name,
    [user.firstName, user.lastName].filter(Boolean).join(' '),
  );
  return full || 'Retailer';
};

export const getMobile = (user?: AuthUser | null): string =>
  pickString(user?.mobile, user?.phone);

export const getEmail = (user?: AuthUser | null): string => pickString(user?.email);

export const getRole = (user?: AuthUser | null): string =>
  pickString(user?.role, user?.userType) || 'RETAILER';

export const getRetailerId = (user?: AuthUser | null): string =>
  pickString(user?.retailerId, user?.retailer_id, user?.id) || '—';

/** UUID used by /api/v1/merchant/biometric-* as retailerId */
export const getRetailerUserId = (user?: AuthUser | null): string =>
  pickString(user?.id, user?.retailerId, user?.retailer_id);

export const getProfilePhoto = (user?: AuthUser | null): string =>
  pickString(
    user?.profileImage,
    user?.profilePhoto,
    user?.profile_photo,
    user?.avatarUrl,
    user?.avatar,
  );

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const amountFrom = (value: unknown): number | null => {
  const direct = pickNumber(value);
  if (direct !== null) {
    return direct;
  }
  const record = asRecord(value);
  if (!record) {
    return null;
  }
  return pickNumber(
    record.balance,
    record.amount,
    record.available,
    record.availableBalance,
    record.available_balance,
    record.walletBalance,
    record.wallet_balance,
    record.currentBalance,
    record.value,
  );
};

const normalizeWalletType = (value: unknown): string =>
  String(value || '')
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, '');

/**
 * Read balance from profile `wallets: [{ walletType, balance }]`.
 * Prefer this over top-level `walletBalance` (often stale 0).
 */
const pickWalletByType = (
  wallets: unknown,
  type: 'MAIN' | 'COMMISSION' | 'AEPS',
): number | null => {
  if (!Array.isArray(wallets)) {
    return null;
  }

  const aliases =
    type === 'MAIN'
      ? ['MAIN', 'WALLET', 'PRIMARY', 'RETAILER']
      : type === 'COMMISSION'
        ? ['COMMISSION', 'PAYTRUE', 'EARNING', 'EARNINGS']
        : ['AEPS'];

  for (const entry of wallets) {
    const row = asRecord(entry);
    if (!row) {
      continue;
    }
    const wt = normalizeWalletType(row.walletType ?? row.type ?? row.wallet_type);
    if (aliases.some(alias => wt === alias || wt.includes(alias))) {
      const amount = amountFrom(row);
      if (amount !== null) {
        return amount;
      }
    }
  }
  return null;
};

export const getWalletBalance = (user?: AuthUser | null): number => {
  if (!user) {
    return 0;
  }

  // 1) wallets[] MAIN — source of truth from /auth/profile
  const fromList = pickWalletByType(user.wallets, 'MAIN');
  if (fromList !== null) {
    return fromList;
  }

  const walletsObj =
    asRecord(user.wallets) || asRecord(user.wallet) || asRecord(user.balances);

  return (
    pickNumber(
      user.mainWallet,
      user.main_wallet,
      user.mainBalance,
      user.main_balance,
      user.availableBalance,
      user.available_balance,
      // walletBalance often 0 while wallets[] has the real amount — keep last
      user.walletBalance,
      user.wallet_balance,
    ) ??
    amountFrom(user.mainWallet) ??
    amountFrom(walletsObj?.main) ??
    amountFrom(walletsObj?.mainWallet) ??
    amountFrom(walletsObj?.wallet) ??
    amountFrom(walletsObj?.balance) ??
    amountFrom(user.wallet) ??
    0
  );
};

export const getCommissionWallet = (user?: AuthUser | null): number => {
  if (!user) {
    return 0;
  }

  const fromList = pickWalletByType(user.wallets, 'COMMISSION');
  if (fromList !== null) {
    return fromList;
  }

  const walletsObj =
    asRecord(user.wallets) || asRecord(user.wallet) || asRecord(user.balances);

  return (
    pickNumber(
      user.commissionWallet,
      user.commission_wallet,
      user.commissionBalance,
      user.commission_balance,
      user.paytrueWallet,
      user.paytrue_wallet,
    ) ??
    amountFrom(user.commissionWallet) ??
    amountFrom(walletsObj?.commission) ??
    amountFrom(walletsObj?.commissionWallet) ??
    amountFrom(walletsObj?.paytrue) ??
    0
  );
};

export const getAepsWallet = (user?: AuthUser | null): number => {
  if (!user) {
    return 0;
  }

  const fromList = pickWalletByType(user.wallets, 'AEPS');
  if (fromList !== null) {
    return fromList;
  }

  const walletsObj =
    asRecord(user.wallets) || asRecord(user.wallet) || asRecord(user.balances);

  return (
    pickNumber(
      user.aepsWallet,
      user.aeps_wallet,
      user.aepsBalance,
      user.aeps_balance,
    ) ??
    amountFrom(user.aepsWallet) ??
    amountFrom(walletsObj?.aeps) ??
    amountFrom(walletsObj?.aepsWallet) ??
    0
  );
};

export const getKycStatus = (user?: AuthUser | null): string =>
  pickString(user?.kycStatus, user?.kyc_status) || 'PENDING';

export const getLastLogin = (user?: AuthUser | null): string => {
  const raw = pickString(user?.lastLogin, user?.last_login, user?.lastLoginAt);
  if (!raw) {
    return '—';
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return raw;
  }
  return date.toLocaleString('en-IN');
};

export const formatWallet = (amount: number): string => formatINR(amount);
