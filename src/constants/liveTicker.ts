export interface LiveTickerItem {
  id: string;
  message: string;
  icon: string;
  color: string;
}

export const LIVE_TICKER_ITEMS: LiveTickerItem[] = [
  {
    id: 'earnings',
    message: 'Check your latest commissions on the earnings dashboard!',
    icon: 'bullhorn',
    color: '#3B82F6',
  },
  {
    id: 'aeps',
    message: 'ICICI AEPS services now available 24x7 with instant settlement.',
    icon: 'flash',
    color: '#F97316',
  },
  {
    id: 'kyc',
    message: 'Complete your KYC to unlock all PayTrue services.',
    icon: 'bullhorn-outline',
    color: '#EC4899',
  },
  {
    id: 'dmt',
    message: 'DMT money transfer is live with secure IMPS settlements.',
    icon: 'bank-transfer',
    color: '#2563EB',
  },
  {
    id: 'upi',
    message: 'UPI Cash Point is ready — serve customers with QR cash-out.',
    icon: 'qrcode-scan',
    color: '#0EA5E9',
  },
];
