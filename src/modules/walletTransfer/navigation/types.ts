import type { WalletTransferUser } from '@/modules/walletTransfer/types';

export type WalletTransferStackParamList = {
  WalletTransferUsers: undefined;
  WalletTransferSend: {
    receiver: WalletTransferUser;
  };
  WalletTransferHistory: undefined;
  WalletTransferSuccess: {
    transactionId: string;
    amount: number;
    receiverName: string;
    duplicate?: boolean;
  };
};
