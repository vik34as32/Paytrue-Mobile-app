import { useCallback, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/common/AppToast';
import { aepsQueryKeys } from '@/lib/queryClient';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { getAepsWalletBalance } from '@/services/wallet/getAepsWalletBalance';
import { isRateLimitedError } from '@/utils/error';

/**
 * Fetches AEPS wallet balance from GET /api/v1/wallet/aeps/balance.
 * Syncs into AEPS Zustand store for shared access. Does not block the screen.
 */
export const useAepsWalletBalance = (enabled = true) => {
  const setWalletBalance = useAepsStore(state => state.setWalletBalance);
  const toastedError = useRef(false);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: aepsQueryKeys.walletBalance(),
    queryFn: getAepsWalletBalance,
    enabled,
    staleTime: 60_000,
    retry: 0,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  useEffect(() => {
    if (query.data) {
      setWalletBalance(query.data.balance ?? 0);
      toastedError.current = false;
      return;
    }
    if (query.isError) {
      if (isRateLimitedError(query.error)) {
        return;
      }
      setWalletBalance(0);
      if (!toastedError.current) {
        toastedError.current = true;
        showToast('Unable to fetch AEPS wallet balance.', 'error');
      }
    }
  }, [query.data, query.isError, setWalletBalance]);

  const refresh = useCallback(async () => {
    toastedError.current = false;
    return queryClient.refetchQueries({
      queryKey: aepsQueryKeys.walletBalance(),
    });
  }, [queryClient]);

  const balance =
    query.data?.balance ?? (query.isError || query.isLoading ? 0 : 0);

  return {
    loading: query.isLoading || query.isFetching,
    isInitialLoading: query.isLoading && !query.data,
    balance: Number.isFinite(balance) ? balance : 0,
    currency: query.data?.currency ?? 'INR',
    walletType: query.data?.walletType ?? 'AEPS',
    status: query.data?.status ?? '',
    error: query.error instanceof Error ? query.error.message : null,
    refresh,
    refetch: query.refetch,
  };
};

export const useInvalidateAepsWalletBalance = () => {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      queryClient.invalidateQueries({
        queryKey: aepsQueryKeys.walletBalance(),
      }),
    [queryClient],
  );
};
