export type TransferMode = 'IMPS' | 'NEFT' | 'RTGS';

export type RemitterStatus = string;

export type BeneficiaryStatus = string;

export type TransactionStatus = string;

export interface Remitter {
  customerId: string;
  name: string;
  mobile: string;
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
  /** Beneficiary mobile when returned by backend */
  mobile?: string;
  /** ISO / provider verification timestamp — web uses verificationDt != null */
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
  /** API message e.g. "Money transferred successfully" */
  message?: string;
  wallet?: TransferReceiptWallet;
  branch?: string;
  bankAddress?: string;
}

export interface DmtTransactionItem {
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

export interface DmtTransactionsPage {
  items: DmtTransactionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export type DmtOtpPurpose = 'registration' | 'transfer' | 'beneficiary';

export type DmtWorkflowStep =
  | 'search'
  | 'kyc'
  | 'biometric'
  | 'beneficiary'
  | 'transfer'
  | 'receipt';

export interface ApiError {
  message: string;
  code?: string;
}

export const DMT_STEPS = [
  'Search',
  'KYC',
  'Biometric',
  'Beneficiary',
  'Transfer',
  'Receipt',
] as const;

export const stepIndex = (step: DmtWorkflowStep): number => {
  const map: Record<DmtWorkflowStep, number> = {
    search: 0,
    kyc: 1,
    biometric: 2,
    beneficiary: 3,
    transfer: 4,
    receipt: 5,
  };
  return map[step];
};
