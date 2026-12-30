import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dmt2QueryKeys } from '@/lib/queryClient';
import { dmt2Service } from '@/modules/dmt2/services/dmt2.service';
import { useDmt2Store } from '@/modules/dmt2/store/dmt2.store';
import type { Beneficiary } from '@/modules/dmt2/types';

export { dmt2QueryKeys } from '@/lib/queryClient';

/**
 * GET DMT2 beneficiaries for remitter mobile.
 * Keeps Zustand list in sync for screens that still read the store.
 */
export const useBeneficiaries = (remitterMobile: string, enabled = true) => {
  const setBeneficiaries = useDmt2Store(state => state.setBeneficiaries);

  return useQuery({
    queryKey: dmt2QueryKeys.beneficiaries(remitterMobile),
    queryFn: async (): Promise<Beneficiary[]> => {
      const list = await dmt2Service.listBeneficiaries(remitterMobile);
      setBeneficiaries(list);
      return list;
    },
    enabled: enabled && Boolean(remitterMobile),
    staleTime: 15_000,
    retry: 2,
  });
};

export const useInvalidateDmt2Beneficiaries = () => {
  const client = useQueryClient();
  return useCallback(
    (mobile: string) =>
      client.invalidateQueries({
        queryKey: dmt2QueryKeys.beneficiaries(mobile),
      }),
    [client],
  );
};
