import type { AuthUser } from '@/types/api';
import type {
  ProfileKycInfo,
  ProfileOutletInfo,
  VirtualCardData,
} from '@/modules/profile/types';
import {
  getDisplayName,
  getRetailerId,
  getWalletBalance,
} from '@/utils/profile';

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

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

export const getUserCode = (user?: AuthUser | null): string =>
  pickString(user?.userCode, user?.retailerCode, getRetailerId(user));

export const getMemberSince = (user?: AuthUser | null): string => {
  const raw = pickString(user?.createdAt, user?.created_at);
  if (!raw) {
    return '—';
  }
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) {
    return raw;
  }
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const getOutletInfo = (user?: AuthUser | null): ProfileOutletInfo => {
  const outlet = asRecord(user?.outlet);
  return {
    outletName: pickString(outlet?.outletName, outlet?.name),
    address: pickString(outlet?.address),
    city: pickString(outlet?.city),
    state: pickString(outlet?.state),
    pincode: pickString(outlet?.pincode, outlet?.pinCode),
    district: pickString(outlet?.district),
    biometricStatus: pickString(
      outlet?.biometricStatus,
      user?.biometricStatus,
      'UNKNOWN',
    ).toUpperCase(),
  };
};

export const getKycInfo = (user?: AuthUser | null): ProfileKycInfo => {
  const kyc = asRecord(user?.kyc);
  const extra = asRecord(user);
  const status = pickString(kyc?.status, extra?.kycStatus, extra?.kyc_status, 'PENDING');
  const aadhaar = pickString(
    kyc?.aadhaarNumber,
    kyc?.aadhaar,
    kyc?.aadhaarNo,
    extra?.aadhaarNumber,
    extra?.aadhaar,
  );
  const pan = pickString(kyc?.panNumber, kyc?.pan);
  return {
    status: status.toUpperCase(),
    aadhaarNumber: aadhaar,
    panNumber: pan,
    aadhaarStatus: aadhaar ? 'LINKED' : 'PENDING',
    panStatus: pan ? 'LINKED' : 'PENDING',
  };
};

export const formatCardNumber = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) {
    return '•••• •••• •••• ••••';
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
};

/** Build virtual card from profile MAIN wallet fields (no hardcoding). */
export const getVirtualCardFromProfile = (
  user?: AuthUser | null,
): VirtualCardData | null => {
  if (!user) {
    return null;
  }
  const wallets = Array.isArray(user.wallets) ? user.wallets : [];
  let main: Record<string, unknown> | null = null;
  for (const entry of wallets) {
    const row = asRecord(entry);
    if (!row) {
      continue;
    }
    const type = String(row.walletType || row.type || '')
      .toUpperCase()
      .replace(/[\s_-]+/g, '');
    if (type === 'MAIN' || type === 'WALLET' || type === 'PRIMARY') {
      main = row;
      break;
    }
  }

  const cardNumber = pickString(
    main?.cardNumber,
    main?.card_number,
    user.cardNumber,
  );
  if (!cardNumber && !main) {
    return null;
  }

  return {
    cardNumber: cardNumber || '',
    retailerName: getDisplayName(user),
    cardHolderName: pickString(
      main?.cardHolderName,
      main?.card_holder_name,
      getDisplayName(user),
    ),
    walletBalance:
      pickNumber(main?.balance, main?.availableBalance) ?? getWalletBalance(user),
    expiry: pickString(main?.expiryDate, main?.expiry, main?.expiry_date, '—'),
    retailerId: pickString(
      main?.retailerCode,
      user.userCode,
      getUserCode(user),
    ),
    currency: pickString(main?.currency, 'INR'),
  };
};

export const isBiometricApproved = (
  bioStatusFromRedux?: string | null,
  user?: AuthUser | null,
): boolean => {
  const fromRedux = String(bioStatusFromRedux || '').toUpperCase();
  if (fromRedux.includes('APPROVED')) {
    return true;
  }
  const fromOutlet = getOutletInfo(user).biometricStatus;
  return fromOutlet.includes('APPROVED');
};
