import type {
  ServiceProcessingConfig,
  TransactionProcessingService,
} from '@/components/TransactionProcessing/types';

const BASE_STATUS = [
  'Connecting securely...',
  'Authenticating bank...',
  'Processing request...',
  'Please wait...',
  'Almost done...',
] as const;

export const SERVICE_PROCESSING_CONFIG: Record<
  TransactionProcessingService,
  ServiceProcessingConfig
> = {
  DMT: {
    flowLabel: 'Transferring Money Securely',
    flowHint: 'Retailer → Bank',
    variant: 'transfer',
    left: { label: 'Retailer', icon: 'storefront-outline', kind: 'retailer' },
    right: { label: 'Bank', icon: 'bank-outline', kind: 'bank' },
    statusMessages: [
      'Sending money securely...',
      ...BASE_STATUS,
    ],
  },
  CASH_WITHDRAWAL: {
    flowLabel: 'Receiving Cash From Bank',
    flowHint: 'Money is being withdrawn securely.',
    variant: 'withdraw',
    left: { label: 'Bank', icon: 'bank-outline', kind: 'bank' },
    right: { label: 'PayTrue', icon: 'wallet-outline', kind: 'wallet' },
    statusMessages: [
      'Receiving cash from bank...',
      ...BASE_STATUS,
    ],
  },
  CASH_DEPOSIT: {
    flowLabel: 'Depositing Cash To Bank',
    flowHint: 'Cash is being deposited securely.',
    variant: 'deposit',
    left: { label: 'PayTrue', icon: 'wallet-outline', kind: 'paytrue' },
    right: { label: 'Bank', icon: 'bank-outline', kind: 'bank' },
    statusMessages: [
      'Depositing cash to bank...',
      ...BASE_STATUS,
    ],
  },
  BALANCE_ENQUIRY: {
    flowLabel: 'Fetching Available Balance',
    flowHint: 'Syncing with your bank.',
    variant: 'sync',
    left: { label: 'Bank', icon: 'bank-outline', kind: 'bank' },
    right: { label: 'PayTrue', icon: 'sync', kind: 'paytrue' },
    statusMessages: [
      'Fetching available balance...',
      ...BASE_STATUS,
    ],
  },
  MINI_STATEMENT: {
    flowLabel: 'Fetching Mini Statement',
    flowHint: 'Retrieving recent transactions.',
    variant: 'document',
    left: { label: 'Bank', icon: 'bank-outline', kind: 'bank' },
    right: { label: 'PayTrue', icon: 'file-document-outline', kind: 'paytrue' },
    statusMessages: [
      'Fetching mini statement...',
      ...BASE_STATUS,
    ],
  },
};

export const mapAepsServiceToProcessing = (
  service: string | null | undefined,
): TransactionProcessingService | null => {
  switch (service) {
    case 'cash_withdrawal':
      return 'CASH_WITHDRAWAL';
    case 'cash_deposit':
      return 'CASH_DEPOSIT';
    case 'balance_enquiry':
      return 'BALANCE_ENQUIRY';
    case 'mini_statement':
      return 'MINI_STATEMENT';
    default:
      return null;
  }
};
