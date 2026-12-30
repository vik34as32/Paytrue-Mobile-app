import type { ServiceCategory, ServiceItem } from '@/types/home';

/**
 * Parent modules only — Home Popular Services + Services tab.
 * AEPS / Wallet child actions live inside their parent screens, not here.
 */
/** Live parents shown first on Services tab (then locked bills). */
export const SERVICES_TAB_PRIORITY_IDS = [
  'dmt',
  'dmt2',
  'dmt3',
  'wallet-transfer',
  'upi-atm',
  'aeps-nsdl',
  'mobile-recharge',
] as const;

/**
 * Home → Popular Services (exactly 12).
 * Always includes DMT, AEPS, UPI ATM first.
 */
export const POPULAR_SERVICE_IDS = [
  'dmt',
  'dmt2',
  'dmt3',
  'upi-atm',
  'aeps-nsdl',
  'mobile-recharge',
  'bbps',
  'fastag-recharge',
  'electricity',
  'dth-recharge',
  'credit-card',
  'insurance',
] as const;

export const APP_SERVICES: ServiceItem[] = [
  // ── Priority / navigable parents ─────────────────────────────────
  {
    id: 'dmt',
    name: 'DMT',
    title: 'DMT',
    icon: 'bank-transfer',
    iconFamily: 'MaterialCommunityIcons',
    color: '#2563EB',
    backgroundColor: '#DBEAFE',
    isEnabled: true,
    category: 'banking',
    route: 'Dmt',
  },
  {
    id: 'dmt2',
    name: 'DMT2',
    title: 'DMT2',
    icon: 'bank-transfer-out',
    iconFamily: 'MaterialCommunityIcons',
    color: '#1D4ED8',
    backgroundColor: '#DBEAFE',
    isNew: true,
    badge: 'NEW',
    isEnabled: true,
    category: 'banking',
    route: 'Dmt2',
  },
  {
    id: 'dmt3',
    name: 'DMT3',
    title: 'DMT3',
    icon: 'bank-transfer-in',
    iconFamily: 'MaterialCommunityIcons',
    color: '#1E40AF',
    backgroundColor: '#DBEAFE',
    isNew: true,
    badge: 'NEW',
    isEnabled: true,
    category: 'banking',
    route: 'Dmt3',
  },
  {
    id: 'wallet-transfer',
    name: 'Wallet Transfer',
    title: 'Wallet Transfer',
    icon: 'wallet-plus',
    iconFamily: 'MaterialCommunityIcons',
    color: '#0F766E',
    backgroundColor: '#CCFBF1',
    isEnabled: true,
    category: 'wallet',
    route: 'WalletTransfer',
  },
  {
    id: 'upi-atm',
    name: 'UPI Cash Point',
    title: 'UPI Cash Point',
    icon: 'qrcode-scan',
    iconFamily: 'MaterialCommunityIcons',
    color: '#1D4ED8',
    backgroundColor: '#DBEAFE',
    isNew: true,
    badge: 'NEW',
    isEnabled: true,
    category: 'aeps',
    route: 'UpiAtm',
  },
  {
    id: 'aeps-nsdl',
    name: 'AEPS',
    title: 'AEPS',
    icon: 'fingerprint',
    iconFamily: 'MaterialCommunityIcons',
    color: '#059669',
    backgroundColor: '#D1FAE5',
    isEnabled: true,
    category: 'aeps',
    route: 'AepsNsdl',
  },
  {
    id: 'mobile-recharge',
    name: 'Mobile Recharge',
    title: 'Mobile Recharge',
    icon: 'cellphone',
    iconFamily: 'MaterialCommunityIcons',
    color: '#0EA5E9',
    backgroundColor: '#E0F2FE',
    isEnabled: false,
    locked: true,
    category: 'recharge',
  },

  // ── Coming soon (compact parents for Home) ───────────────────────
  {
    id: 'bbps',
    name: 'BBPS',
    title: 'BBPS',
    icon: 'file-document-outline',
    iconFamily: 'MaterialCommunityIcons',
    color: '#2563EB',
    backgroundColor: '#DBEAFE',
    isEnabled: false,
    locked: true,
    category: 'bills',
  },
  {
    id: 'bank-account-verification',
    name: 'Bank Account Verification',
    title: 'Bank Account Verification',
    icon: 'bank-check',
    iconFamily: 'MaterialCommunityIcons',
    color: '#4F46E5',
    backgroundColor: '#E0E7FF',
    isEnabled: false,
    locked: true,
    category: 'banking',
  },
];

/** AEPS / Wallet internal actions — never show as standalone service cards. */
export const HIDDEN_SERVICE_NAMES = [
  'Cash Withdrawal',
  'Cash Deposit',
  'Balance Enquiry',
  'Balance Inquiry',
  'Mini Statement',
  'Aadhaar Pay',
  'AadhaarPay',
  'Fund Request',
  'Commission Wallet',
  'Transaction Status',
  'Xpress DMT',
] as const;

export const HIDDEN_SERVICE_IDS = [
  'cash-withdrawal',
  'cash-deposit',
  'balance-enquiry',
  'balance-inquiry',
  'mini-statement',
  'aadhaar-pay',
  'fund-request',
  'commission-wallet',
  'transaction-status',
  'xpress-dmt',
] as const;

/** Generic / placeholder icons that must never render as service cards. */
export const PLACEHOLDER_SERVICE_ICONS = [
  'apps',
  'grid',
  'dots-grid',
  'view-grid',
  'view-grid-outline',
  'apps-box',
  'default',
  'placeholder',
  'help',
  'help-circle',
  'help-circle-outline',
] as const;

export const APP_SERVICE_CATEGORIES: ServiceCategory[] = [
  'banking',
  'aeps',
  'wallet',
  'recharge',
  'bills',
  'other',
];

/** Clone catalog so callers can safely mutate flags (securityLocked, etc.). */
export const cloneAppServices = (): ServiceItem[] =>
  APP_SERVICES.map(item => ({
    ...item,
    title: item.title || item.name,
    locked: item.isEnabled === false ? true : item.locked,
    isEnabled: item.isEnabled !== false,
  }));
