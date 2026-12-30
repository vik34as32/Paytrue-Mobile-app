import { Colors } from '@/constants/colors';
import { cloneAppServices } from '@/constants/appServices';
import type { QuickActionItem, ServiceItem, UserProfile, WalletBalances } from '@/types/home';

export const DEFAULT_WALLET_BALANCES: WalletBalances = {
  mainWallet: 0,
  paytrueWallet: 0,
  aepsWallet: 0,
};

export const DEFAULT_USER: UserProfile = {
  name: 'Retailer',
  unreadNotifications: 0,
};

/** Quick actions on Home — wallet shortcuts (not Services catalog). */
export const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'add-money',
    label: 'Add Money',
    icon: 'wallet-plus',
    color: Colors.primary,
    backgroundColor: Colors.softBlue,
  },
  {
    id: 'fund-request',
    label: 'Fund Request',
    icon: 'cash-plus',
    color: '#0EA5E9',
    backgroundColor: '#E0F2FE',
    isNew: true,
  },
  {
    id: 'commission-wallet',
    label: 'Commission Wallet',
    icon: 'cash-multiple',
    color: '#059669',
    backgroundColor: '#D1FAE5',
    isNew: true,
  },
  {
    id: 'transfer',
    label: 'Transfer',
    icon: 'swap-horizontal',
    color: '#8B5CF6',
    backgroundColor: '#EDE9FE',
  },
  {
    id: 'passbook',
    label: 'Passbook',
    icon: 'book-open-variant',
    color: '#F59E0B',
    backgroundColor: '#FEF3C7',
    isNew: true,
  },
];

/**
 * @deprecated Prefer `buildRetailerServices` / APP_SERVICES.
 * Kept in sync with parent-only catalog for any legacy imports.
 */
export const POPULAR_SERVICES: ServiceItem[] = cloneAppServices();
