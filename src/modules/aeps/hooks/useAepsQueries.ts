import { useQuery } from '@tanstack/react-query';
import { aepsQueryKeys } from '@/lib/queryClient';
import { aepsLedgerApi } from '@/modules/aeps/services/aepsLedgerApi';
import { aepsService } from '@/modules/aeps/services/aeps.service';
import { DEFAULT_AEPS_LEDGER_FILTERS } from '@/modules/aeps/types/ledger.types';

export const useAepsHealth = (enabled = true) =>
  useQuery({
    queryKey: aepsQueryKeys.health(),
    queryFn: ({ signal }) => {
      void signal;
      return aepsService.getHealthStatus();
    },
    enabled,
    staleTime: 60_000,
    retry: 1,
  });

export const useAepsBanks = (enabled = true) =>
  useQuery({
    queryKey: aepsQueryKeys.banks(),
    queryFn: () => aepsService.getBanks(),
    enabled,
    staleTime: 5 * 60_000,
    retry: 1,
  });

/** Dashboard: live CW + CD ledger after daily login. */
export const useAepsLedgerList = (enabled = true) =>
  useQuery({
    queryKey: aepsQueryKeys.ledger({ mode: 'dashboard-cw-cd' }),
    queryFn: async () => {
      const page = await aepsLedgerApi.list(1, DEFAULT_AEPS_LEDGER_FILTERS);
      return page.items;
    },
    enabled,
    staleTime: 0,
    retry: 1,
    refetchOnMount: 'always',
  });

export { useAepsLedger } from '@/modules/aeps/hooks/useAepsLedger';
export { useAepsLedgerDetail } from '@/modules/aeps/hooks/useAepsLedgerDetail';
