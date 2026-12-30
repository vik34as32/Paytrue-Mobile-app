import { walletLedgerApi } from '@/modules/walletLedger/api/walletLedger.api';
import type { WalletLedgerParams } from '@/modules/walletLedger/types';
import { getErrorMessage } from '@/utils/error';

export const walletLedgerService = {
  async list(params?: WalletLedgerParams) {
    try {
      return await walletLedgerApi.list(params);
    } catch (error) {
      throw new Error(
        getErrorMessage(error, 'Unable to load wallet ledger'),
      );
    }
  },
};
