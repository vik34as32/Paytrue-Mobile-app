import { Colors } from '@/constants/colors';
import type {
  AepsBank,
  AepsRetailerProfile,
  AepsServiceItem,
  AepsServiceType,
  AepsTransaction,
  BiometricDevice,
} from '@/modules/aeps/types';

export const BIOMETRIC_DEVICES: BiometricDevice[] = [
  {
    id: 'morpho',
    name: 'MORPHO',
    serviceName: 'MORPHO RD Service',
    accent: Colors.aepsMorpho,
    accentDark: Colors.aepsMorphoDark,
    deviceId: 'MRD1234567',
    packages: [
      'com.scl.rdservice',
      'com.idemia.l1rdservice',
      'com.morpho.android.rdservice',
    ],
  },
  {
    id: 'mantra',
    name: 'MANTRA',
    serviceName: 'MANTRA RD Service',
    accent: Colors.aepsMantra,
    accentDark: Colors.aepsMantraDark,
    deviceId: 'MNT9876543',
    packages: [
      'com.mantra.rdservice',
      'com.mantra.mfs100.rdservice',
      'com.mantra.mfs110.rdservice',
    ],
  },
];

export const AEPS_RETAILER: AepsRetailerProfile = {
  name: 'Rahul Sharma',
  retailerId: 'PT-RET-20458',
  lastLogin: new Date().toLocaleString('en-IN'),
};

export const AEPS_SERVICES: AepsServiceItem[] = [
  {
    id: 'cash_withdrawal',
    title: 'Cash Withdrawal',
    icon: 'cash-minus',
    color: '#059669',
    backgroundColor: '#D1FAE5',
  },
  {
    id: 'cash_deposit',
    title: 'Cash Deposit',
    icon: 'cash-plus',
    color: '#EA580C',
    backgroundColor: '#FFEDD5',
  },
  {
    id: 'balance_enquiry',
    title: 'Balance Enquiry',
    icon: 'wallet-outline',
    color: '#2563EB',
    backgroundColor: '#DBEAFE',
  },
  {
    id: 'mini_statement',
    title: 'Mini Statement',
    icon: 'file-document-outline',
    color: '#7C3AED',
    backgroundColor: '#EDE9FE',
  },
  {
    id: 'aadhaar_pay',
    title: 'Aadhaar Pay',
    icon: 'card-account-details-outline',
    color: '#DB2777',
    backgroundColor: '#FCE7F3',
  },
  {
    id: 'upi_atm',
    title: 'UPI ATM',
    icon: 'qrcode-scan',
    color: '#1D4ED8',
    backgroundColor: '#DBEAFE',
    isNew: true,
  },
  {
    id: 'history',
    title: 'Transaction History',
    icon: 'history',
    color: '#0D9488',
    backgroundColor: '#CCFBF1',
  },
];

export const AEPS_RECENT: AepsTransaction[] = [
  {
    id: 'aeps-1',
    type: 'Cash Withdrawal',
    amount: 2000,
    status: 'SUCCESS',
    date: '2026-07-25T16:40:00+05:30',
    aadhaarMasked: 'XXXX-XXXX-4521',
    bankName: 'State Bank of India',
    rrn: '620745890123',
  },
  {
    id: 'aeps-2',
    type: 'Balance Enquiry',
    amount: 0,
    status: 'SUCCESS',
    date: '2026-07-25T12:18:00+05:30',
    aadhaarMasked: 'XXXX-XXXX-8890',
    bankName: 'HDFC Bank',
    rrn: '620745890455',
  },
  {
    id: 'aeps-3',
    type: 'Cash Deposit',
    amount: 1500,
    status: 'SUCCESS',
    date: '2026-07-24T19:05:00+05:30',
    aadhaarMasked: 'XXXX-XXXX-1122',
    bankName: 'ICICI Bank',
    rrn: '620745891002',
  },
];

export const AEPS_BANKS: AepsBank[] = [
  { id: 'sbi', name: 'State Bank of India', shortName: 'SBI' },
  { id: 'hdfc', name: 'HDFC Bank', shortName: 'HDFC' },
  { id: 'icici', name: 'ICICI Bank', shortName: 'ICICI' },
  { id: 'axis', name: 'Axis Bank', shortName: 'AXIS' },
  { id: 'pnb', name: 'Punjab National Bank', shortName: 'PNB' },
  { id: 'bob', name: 'Bank of Baroda', shortName: 'BOB' },
];

export const DEFAULT_AEPS_BALANCE = 25680.5;

/**
 * PayTrue MPIN is not part of AEPS. Biometric / RD is the authenticator.
 * DMT / DMT2 / DMT3 / Wallet Transfer keep their own MPIN gates.
 */
export const aepsServiceRequiresMpin = (_service: AepsServiceType): boolean =>
  false;
