export interface WalletBalances {
  mainWallet: number;
  paytrueWallet: number;
  aepsWallet: number;
}

export interface QuickActionItem {
  id: string;
  label: string;
  icon: string;
  color: string;
  backgroundColor: string;
  isNew?: boolean;
}

export type ServiceCategory =
  | 'banking'
  | 'aeps'
  | 'wallet'
  | 'recharge'
  | 'bills'
  | 'other';

export interface ServiceItem {
  id: string;
  /** Display label (same as title; kept for existing UI). */
  name: string;
  /** Preferred display title — falls back to name. */
  title?: string;
  icon: string;
  iconFamily: 'MaterialCommunityIcons' | 'Ionicons' | 'FontAwesome5';
  color: string;
  backgroundColor: string;
  isNew?: boolean;
  /** Optional badge text (e.g. NEW). */
  badge?: string;
  /**
   * false = disabled / Coming Soon — shown but navigation blocked.
   * Defaults to true when omitted.
   */
  isEnabled?: boolean;
  category?: ServiceCategory;
  /** @deprecated Prefer isEnabled:false — Coming Soon tiles. */
  locked?: boolean;
  /** Security gate — Mini KYC / MPIN / biometric incomplete. */
  securityLocked?: boolean;
  /** Optional route key used by shared navigation helper. */
  route?: string;
}

export interface UserProfile {
  name: string;
  avatarUri?: string;
  unreadNotifications: number;
}

export type MainTabRoute = 'Home' | 'Services' | 'ScanPay' | 'History' | 'Profile';
