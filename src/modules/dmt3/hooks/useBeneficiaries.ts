import { useCallback } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { dmt3QueryKeys } from '@/lib/queryClient';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import type { Beneficiary } from '@/modules/dmt3/types';
import { pickRemitterId } from '@/modules/dmt3/utils/remitterFlow';

export { dmt3QueryKeys } from '@/lib/queryClient';

export const DMT3_BENEFICIARY_STALE_MS = 60_000;

/**
 * GET /api/v1/dmt3/beneficiaries for the current remitter.
 * Passes remitterMobile and remitterId (UUID) when available.
 * Keeps Zustand list in sync for screens that still read the store.
 */
export const useBeneficiaries = (remitterMobile: string, enabled = true) => {
  const setBeneficiaries = useDmt3Store(state => state.setBeneficiaries);
  const remitter = useDmt3Store(state => state.remitter);
  const remitterId = pickRemitterId(remitter);
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: dmt3QueryKeys.beneficiaries(remitterMobile),
    queryFn: async (): Promise<Beneficiary[]> => {
      const list = await dmt3Service.listBeneficiaries(
        remitterMobile,
        remitterId,
      );
      setBeneficiaries(list);
      return list;
    },
    enabled: enabled && Boolean(remitterMobile),
    initialData: () =>
      queryClient.getQueryData<Beneficiary[]>(
        dmt3QueryKeys.beneficiaries(remitterMobile),
      ),
    staleTime: DMT3_BENEFICIARY_STALE_MS,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
  });
};

/** Prefetch/reuse cached GET beneficiaries. Dedupes in-flight + fresh cache. */
export const seedDmt3Beneficiaries = (
  queryClient: QueryClient,
  remitterMobile: string,
  list: Beneficiary[],
) => {
  queryClient.setQueryData(dmt3QueryKeys.beneficiaries(remitterMobile), list);
  useDmt3Store.getState().setBeneficiaries(list);
};

export const prefetchDmt3Beneficiaries = async (
  queryClient: QueryClient,
  remitterMobile: string,
  remitterId?: string,
): Promise<Beneficiary[]> => {
  const setBeneficiaries = useDmt3Store.getState().setBeneficiaries;
  const list = await queryClient.fetchQuery({
    queryKey: dmt3QueryKeys.beneficiaries(remitterMobile),
    queryFn: async (): Promise<Beneficiary[]> => {
      const rows = await dmt3Service.listBeneficiaries(
        remitterMobile,
        remitterId,
      );
      setBeneficiaries(rows);
      return rows;
    },
    staleTime: DMT3_BENEFICIARY_STALE_MS,
  });
  setBeneficiaries(list);
  return list;
};

export const useInvalidateDmt3Beneficiaries = () => {
  const client = useQueryClient();
  return useCallback(
    (mobile: string) =>
      client.invalidateQueries({
        queryKey: dmt3QueryKeys.beneficiaries(mobile),
      }),
    [client],
  );
};
