import { useCallback } from 'react';
import { refreshUserProfile } from '@/services/refreshUserProfile';

/**
 * After successful AEPS CW / CD / BE / MS / Aadhaar Pay —
 * refresh main wallet, commission wallet, AEPS wallet, and profile.
 */
export const useAepsPostTxnRefresh = () => {
  return useCallback(
    () =>
      refreshUserProfile({
        includeLedger: true,
        includeAepsWallet: true,
      }),
    [],
  );
};
