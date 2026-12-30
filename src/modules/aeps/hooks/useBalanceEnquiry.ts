import { useMutation } from '@tanstack/react-query';
import {
  aepsBalanceEnquiryService,
  type BalanceEnquiryInput,
} from '@/modules/aeps/services/aepsBalanceEnquiry';

/**
 * React Query mutation for POST /api/v1/aeps/balance-enquiry
 */
export const useBalanceEnquiry = () =>
  useMutation({
    mutationFn: (input: BalanceEnquiryInput) =>
      aepsBalanceEnquiryService.enquire(input),
    retry: 0,
  });
