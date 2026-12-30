export type WalletTransferRole =
  | 'RETAILER'
  | 'DISTRIBUTOR'
  | 'MASTER_DISTRIBUTOR';

export interface WalletTransferUser {
  id: string;
  userId: string;
  name: string;
  mobile: string;
  userCode: string;
  role: string;
  status: string;
  walletBalance: number;
}

export interface WalletTransferParty {
  id: string;
  name: string;
  mobile: string;
  userCode: string;
  role: string;
}

export interface WalletTransferHistoryItem {
  id: string;
  transactionId: string;
  amount: number;
  status: string;
  remarks: string;
  direction: 'DEBIT' | 'CREDIT';
  createdAt: string;
  sender: WalletTransferParty | null;
  receiver: WalletTransferParty | null;
}

export interface WalletTransferResult {
  transactionId: string;
  transferId: string;
  receiverId: string;
  amount: number;
  status: string;
  remarks: string;
  duplicate: boolean;
}

export interface PaginatedList<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface TransferPayload {
  receiverId: string;
  amount: number;
  remarks?: string;
  mpin: string;
  idempotencyKey: string;
}
