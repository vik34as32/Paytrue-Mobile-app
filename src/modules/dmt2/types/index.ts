export type TransferMode = 'IMPS' | 'NEFT' | 'RTGS';

export type RemitterStatus = string;
export type BeneficiaryStatus = string;
export type TransactionStatus = string;

export interface Remitter {
  customerId: string;
  name: string;
  mobile: string;
  email?: string;
  aadhaarMasked: string;
  status: RemitterStatus;
  referenceKey?: string;
  rawStatus?: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
  accountMasked: string;
  ifsc: string;
  accountType: string;
  status: BeneficiaryStatus;
  verified: boolean;
  isDefault?: boolean;
  mobile?: string;
  email?: string;
  verificationDt?: string | null;
}

export interface BankOption {
  id: string;
  name: string;
  ifscPrefix: string;
}

export interface BankVerificationResult {
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  accountType: string;
  matchPercentage?: number | null;
  verificationStatus?: string;
  verifiedName?: string;
}

export interface TransferChargeBreakdown {
  amount: number;
  charges: number;
  gst: number;
  finalDebit: number;
}

export interface TransferReceiptWallet {
  openingBalance?: number;
  transferAmount?: number;
  charge?: number;
  totalDeducted?: number;
  closingBalance?: number;
}

export interface TransferReceipt {
  transactionId: string;
  rrn: string;
  utr: string;
  amount: number;
  charges: number;
  gst: number;
  finalDebit: number;
  mode: TransferMode;
  remarks: string;
  status: TransactionStatus;
  date: string;
  beneficiary: Beneficiary;
  remitter: Remitter;
  reference?: string;
  message?: string;
  wallet?: TransferReceiptWallet;
  branch?: string;
  bankAddress?: string;
}

export interface Dmt2TransactionItem {
  id: string;
  reference: string;
  status: string;
  nextAction: string;
  service: string;
  ledgerService: string;
  amount: number;
  charges: number;
  commission: number;
  debitAmount: number;
  openingBalance: number;
  closingBalance: number;
  transferMode: string;
  externalRef: string;
  bankRef: string;
  orderId: string;
  transactionId: string;
  statusCode: string;
  providerStatus: string;
  providerMessage: string;
  remarks: string;
  senderMobile: string;
  senderName: string;
  beneficiaryName: string;
  beneficiaryAccount: string;
  ifsc: string;
  bankName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Dmt2TransactionsPage {
  items: Dmt2TransactionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export type Dmt2OtpPurpose = 'registration' | 'beneficiary';

export type Dmt2WorkflowStep =
  | 'search'
  | 'register'
  | 'beneficiary'
  | 'transfer'
  | 'receipt';

export interface ApiError {
  message: string;
  code?: string;
}

/** No biometric step — matches DMT2 product. */
export const DMT2_STEPS = [
  'Search',
  'Register',
  'Beneficiary',
  'Transfer',
  'Receipt',
] as const;

export const stepIndex = (step: Dmt2WorkflowStep): number => {
  const map: Record<Dmt2WorkflowStep, number> = {
    search: 0,
    register: 1,
    beneficiary: 2,
    transfer: 3,
    receipt: 4,
  };
  return map[step];
};

export const RTGS_MIN_AMOUNT = 200_000;
