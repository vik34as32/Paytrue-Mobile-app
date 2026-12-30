export type FundRequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | string;

export type FundRequestSort = 'newest' | 'oldest';

export interface CompanyBankAccount {
  id: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  accountType?: string;
  status?: string;
  raw: Record<string, unknown>;
}

export interface FundRequestPerson {
  id?: string;
  name: string;
  code?: string;
  role?: string;
  mobile?: string;
  email?: string;
  raw?: Record<string, unknown>;
}

export interface FundRequestItem {
  id: string;
  reference: string;
  referenceNumber: string;
  utr: string;
  amount: number;
  paymentMode: string;
  fundingMode: string;
  status: FundRequestStatus;
  depositDate: string;
  createdAt: string;
  updatedAt: string;
  remarks: string;
  adminRemarks: string;
  approvalRemarks: string;
  rejectionRemarks: string;
  approvedAt: string;
  rejectedAt: string;
  cancelledAt: string;
  imageUrl: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  bankAccountId: string;
  requester: FundRequestPerson | null;
  approver: FundRequestPerson | null;
  approvedBy: string;
  rejectedBy: string;
  companyAccount: CompanyBankAccount | null;
  raw: Record<string, unknown>;
}

export interface FundRequestListResult {
  items: FundRequestItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface CreateFundRequestPayload {
  amount: number;
  paymentMode: string;
  referenceNumber: string;
  /** Usually same as referenceNumber / UTR from bank slip */
  utr?: string;
  depositDate: string;
  remarks?: string;
  /** Matches web portal FormData field `linkedBankAccountId` */
  linkedBankAccountId: string;
  image: {
    uri: string;
    type: string;
    name: string;
  };
}

export interface FundRequestListParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sort?: FundRequestSort;
}

export const PAYMENT_MODES = [
  'IMPS',
  'NEFT',
  'RTGS',
  'UPI',
  'CASH',
  'CHEQUE',
] as const;

export const FUND_REQUEST_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
  { key: 'CANCELLED', label: 'Cancelled' },
] as const;
