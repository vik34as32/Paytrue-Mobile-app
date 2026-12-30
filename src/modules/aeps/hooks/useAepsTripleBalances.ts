import { useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { aepsQueryKeys } from '@/lib/queryClient';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { getAepsTripleBalances } from '@/services/wallet/getAepsWalletBalance';

/**
 * GET /api/v1/wallet/aeps/balances — Main + AEPS + Commission.
 * Keeps Zustand AEPS balance in sync with the dedicated balance query cache.
 */
export const useAepsTripleBalances = (enabled = true) => {
  const setWalletBalance = useAepsStore(state => state.setWalletBalance);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: aepsQueryKeys.tripleBalances(),
    queryFn: getAepsTripleBalances,
    enabled,
    staleTime: 60_000,
    retry: 0,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  useEffect(() => {
    if (!query.data) {
      return;
    }
    const aeps = query.data.aepsWalletBalance;
    setWalletBalance(Number.isFinite(aeps) ? aeps : 0);
    queryClient.setQueryData(aepsQueryKeys.walletBalance(), {
      balance: Number.isFinite(aeps) ? aeps : 0,
      currency: query.data.currency,
      walletType: 'AEPS',
      status: 'ACTIVE',
      raw: {
        success: true,
        balance: Number.isFinite(aeps) ? aeps : 0,
        currency: query.data.currency,
        walletType: 'AEPS',
        status: 'ACTIVE',
      },
    });
  }, [query.data, queryClient, setWalletBalance]);

  const refresh = useCallback(async () => {
    return queryClient.refetchQueries({
      queryKey: aepsQueryKeys.tripleBalances(),
    });
  }, [queryClient]);

  return {
    loading: query.isLoading || query.isFetching,
    isInitialLoading: query.isLoading && !query.data,
    aepsBalance: query.data?.aepsWalletBalance ?? 0,
    mainBalance: query.data?.mainWalletBalance ?? 0,
    commissionBalance: query.data?.commissionWalletBalance ?? 0,
    currency: query.data?.currency ?? 'INR',
    error: query.error instanceof Error ? query.error.message : null,
    refresh,
    refetch: query.refetch,
  };
};
