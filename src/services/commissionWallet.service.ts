import { commissionWalletApi } from '@/modules/commissionWallet/api/commissionWallet.api';
import type {
  CommissionHistoryParams,
  TransferCommissionPayload,
} from '@/modules/commissionWallet/types';
import { getErrorMessage } from '@/utils/error';

const wrap = async <T>(fn: () => Promise<T>, fallback: string): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw new Error(getErrorMessage(error, fallback));
  }
};

export const commissionWalletService = {
  getBalance(mainWallet: number | null = null) {
    return wrap(
      () => commissionWalletApi.getBalance(mainWallet),
      'Unable to load commission wallet balance',
    );
  },

  transfer(payload: TransferCommissionPayload) {
    return wrap(
      () => commissionWalletApi.transfer(payload),
      'Unable to transfer commission',
    );
  },

  getHistory(params?: CommissionHistoryParams) {
    return wrap(
      () => commissionWalletApi.getHistory(params),
      'Unable to load commission history',
    );
  },

  getTransferHistory(params?: CommissionHistoryParams) {
    return wrap(
      () => commissionWalletApi.getTransferHistory(params),
      'Unable to load transfer history',
    );
  },
};
