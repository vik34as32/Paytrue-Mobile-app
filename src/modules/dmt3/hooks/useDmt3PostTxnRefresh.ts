import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { dmt3QueryKeys } from '@/lib/queryClient';
import { refreshUserProfile } from '@/services/refreshUserProfile';

/** Refresh wallet/profile after dmt3 payout without invalidating DMT caches. */
export const useDmt3PostTxnRefresh = () => {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await refreshUserProfile({
      includeLedger: true,
      invalidateDmt: false,
    });
    await queryClient.invalidateQueries({ queryKey: dmt3QueryKeys.all });
  }, [queryClient]);
};
