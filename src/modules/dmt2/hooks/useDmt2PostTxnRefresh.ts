import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { dmt2QueryKeys } from '@/lib/queryClient';
import { refreshUserProfile } from '@/services/refreshUserProfile';

/** Refresh wallet/profile after DMT2 payout without invalidating DMT caches. */
export const useDmt2PostTxnRefresh = () => {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await refreshUserProfile({
      includeLedger: true,
      invalidateDmt: false,
    });
    await queryClient.invalidateQueries({ queryKey: dmt2QueryKeys.all });
  }, [queryClient]);
};
