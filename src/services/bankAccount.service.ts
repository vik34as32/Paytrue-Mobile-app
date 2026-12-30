import { bankAccountApi } from '@/modules/fundRequest/api/fundRequest.api';
import { getErrorMessage } from '@/utils/error';

export const bankAccountService = {
  /** Retailer registered bank accounts from GET /api/v1/my-bank-accounts */
  listCompanyAccounts() {
    return bankAccountApi.listMine().catch(error => {
      throw new Error(
        getErrorMessage(error, 'Unable to load bank accounts'),
      );
    });
  },
};
