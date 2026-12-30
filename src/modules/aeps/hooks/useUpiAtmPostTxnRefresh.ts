import { useCallback } from 'react';
import { refreshUserProfile } from '@/services/refreshUserProfile';

/** Refresh wallet, commission, profile and UPI ATM history after a txn. */
export const useUpiAtmPostTxnRefresh = () => {
  return useCallback(
    () =>
      refreshUserProfile({
        includeLedger: true,
        includeAepsWallet: true,
        invalidateUpiAtm: true,
      }),
    [],
  );
};
