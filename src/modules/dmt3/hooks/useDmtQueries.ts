import { useMutation, useQuery } from '@tanstack/react-query';
import { dmt3QueryKeys } from '@/lib/queryClient';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
export {
  useBeneficiaries,
  useInvalidateDmt3Beneficiaries,
} from '@/modules/dmt3/hooks/useBeneficiaries';

export { dmt3QueryKeys };

export const useRemitterLookup = () =>
  useMutation({
    mutationFn: (mobile: string) => dmt3Service.lookupRemitter(mobile),
  });

export const useDmt3Banks = (enabled = true) =>
  useQuery({
    queryKey: dmt3QueryKeys.banks(),
    queryFn: () => dmt3Service.listBanks(),
    enabled,
    staleTime: 10 * 60_000,
    retry: 2,
  });
