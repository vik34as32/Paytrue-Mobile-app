export type TransferMode = 'IMPS' | 'NEFT' | 'RTGS';

export type RemitterStatus = string;
export type BeneficiaryStatus = string;
export type TransactionStatus = string;

export interface Remitter {
  /** Backend remitter UUID (`dmt3_remitters.id`) when present. */
  id?: string;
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
  ifscGlobal?: string;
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
  commission: number;
  finalDebit: number;
  netAmount?: number;
  /** Extra API fields for display (label → value). */
  extras?: Array<{ label: string; value: string }>;
  raw?: Record<string, unknown>;
}

export interface Dmt3CommissionPreview {
  amount: number;
  charges: number;
  gst: number;
  commission: number;
  finalDebit: number;
  netAmount?: number;
  extras: Array<{ label: string; value: string }>;
  raw: Record<string, unknown>;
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

export interface Dmt3TransactionItem {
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
  /** Bank UTR / RRN when present. */
  utr?: string;
  enquiryAllowed?: boolean;
  showCheckStatus?: boolean;
  retailerName?: string;
  retailerMobile?: string;
}

export interface Dmt3TransactionsPage {
  items: Dmt3TransactionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export type Dmt3OtpPurpose = 'registration' | 'beneficiary';

export type Dmt3WorkflowStep =
  | 'search'
  | 'register'
  | 'beneficiary'
  | 'transfer'
  | 'receipt';

export interface ApiError {
  message: string;
  code?: string;
}

/** No biometric step — matches dmt3 product. */
export const DMT3_STEPS = [
  'Search',
  'Register',
  'Beneficiary',
  'Transfer',
  'Receipt',
] as const;

export const stepIndex = (step: Dmt3WorkflowStep): number => {
  const map: Record<Dmt3WorkflowStep, number> = {
    search: 0,
    register: 1,
    beneficiary: 2,
    transfer: 3,
    receipt: 4,
  };
  return map[step];
};

/** IMPS / NEFT transfer limits (DMT3 product). */
export const DMT3_IMPS_MIN_AMOUNT = 1_000;
export const DMT3_IMPS_MAX_AMOUNT = 50_000;

export const RTGS_MIN_AMOUNT = 200_000;

/** Roles allowed to see DMT3 admin surfaces. */
export const DMT3_ADMIN_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'MASTER_DISTRIBUTOR',
  'DISTRIBUTOR',
] as const;

export type Dmt3AdminRole = (typeof DMT3_ADMIN_ROLES)[number];

export const isDmt3AdminRole = (role?: string | null): boolean => {
  if (!role) {
    return false;
  }
  const normalized = role.trim().toUpperCase().replace(/\s+/g, '_');
  return (DMT3_ADMIN_ROLES as readonly string[]).includes(normalized);
};

/** Enquiry allowed only after this many ms from createdAt. */
export const DMT3_ENQUIRY_COOLDOWN_MS = 30_000;
