import { useMutation, useQuery } from '@tanstack/react-query';
import { dmtQueryKeys } from '@/lib/queryClient';
import { dmtService } from '@/modules/dmt/services/dmt.service';

export { dmtQueryKeys } from '@/lib/queryClient';
export {
  useBeneficiaries,
  useInvalidateDmtBeneficiaries,
} from '@/modules/dmt/hooks/useBeneficiaries';

export const useRemitterCheck = () =>
  useMutation({
    mutationFn: (mobile: string) => dmtService.checkRemitter(mobile),
  });

export const useDmtBanks = (enabled = true) =>
  useQuery({
    queryKey: dmtQueryKeys.banks(),
    queryFn: () => dmtService.listBanks(),
    enabled,
    staleTime: 5 * 60_000,
    retry: 2,
  });
