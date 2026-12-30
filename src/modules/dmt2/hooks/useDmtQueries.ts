import { useMutation } from '@tanstack/react-query';
import { dmt2QueryKeys } from '@/lib/queryClient';
import { dmt2Service } from '@/modules/dmt2/services/dmt2.service';
export {
  useBeneficiaries,
  useInvalidateDmt2Beneficiaries,
} from '@/modules/dmt2/hooks/useBeneficiaries';

export { dmt2QueryKeys };

export const useRemitterLookup = () =>
  useMutation({
    mutationFn: (mobile: string) => dmt2Service.lookupRemitter(mobile),
  });
