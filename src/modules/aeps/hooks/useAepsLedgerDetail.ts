import { useQuery } from '@tanstack/react-query';
import { aepsQueryKeys } from '@/lib/queryClient';
import { aepsLedgerApi } from '@/modules/aeps/services/aepsLedgerApi';

export const useAepsLedgerDetail = (
  referenceId: string,
  enabled = true,
) =>
  useQuery({
    queryKey: aepsQueryKeys.ledgerDetail(referenceId),
    queryFn: () => aepsLedgerApi.detail(referenceId),
    enabled: enabled && Boolean(referenceId),
    staleTime: 60_000,
    retry: 1,
  });
