import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dmtQueryKeys } from '@/lib/queryClient';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import type { Beneficiary } from '@/modules/dmt/types';

export { dmtQueryKeys } from '@/lib/queryClient';

/**
 * GET /api/v1/dmt/beneficiaries?senderMobile=
 * Keeps Zustand list in sync for screens that still read the store.
 */
export const useBeneficiaries = (senderMobile: string, enabled = true) => {
  const setBeneficiaries = useDmtStore(state => state.setBeneficiaries);

  return useQuery({
    queryKey: dmtQueryKeys.beneficiaries(senderMobile),
    queryFn: async (): Promise<Beneficiary[]> => {
      const list = await dmtService.listBeneficiaries(senderMobile);
      setBeneficiaries(list);
      return list;
    },
    enabled: enabled && Boolean(senderMobile),
    staleTime: 15_000,
    retry: 2,
  });
};

export const useInvalidateDmtBeneficiaries = () => {
  const client = useQueryClient();
  return useCallback(
    (mobile: string) =>
      client.invalidateQueries({
        queryKey: dmtQueryKeys.beneficiaries(mobile),
      }),
    [client],
  );
};
