import { useCallback } from 'react';
import { refreshUserProfile } from '@/services/refreshUserProfile';

/** Refresh wallet, profile and DMT caches after a successful DMT transfer. */
export const useDmtPostTxnRefresh = () => {
  return useCallback(
    () =>
      refreshUserProfile({
        includeLedger: true,
        invalidateDmt: true,
      }),
    [],
  );
};
