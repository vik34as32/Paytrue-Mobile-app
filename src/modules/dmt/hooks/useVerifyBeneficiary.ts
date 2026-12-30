import { useMutation } from '@tanstack/react-query';
import { useInvalidateDmtBeneficiaries } from '@/modules/dmt/hooks/useBeneficiaries';
import { dmtService } from '@/modules/dmt/services/dmt.service';

export interface VerifyBeneficiaryInput {
  beneficiaryId: string;
  otp?: string;
  referenceKey?: string;
  senderMobile?: string;
}

/**
 * POST /api/v1/dmt/beneficiary/verify
 * Body: { beneficiaryId, otp?, referenceKey?, senderMobile? } (+ serviceId)
 */
export const useVerifyBeneficiary = () => {
  const invalidate = useInvalidateDmtBeneficiaries();

  return useMutation({
    mutationFn: (input: VerifyBeneficiaryInput) =>
      dmtService.verifyBeneficiary({
        beneficiaryId: input.beneficiaryId,
        otp: input.otp,
        referenceKey: input.referenceKey,
        senderMobile: input.senderMobile,
      }),
    onSuccess: async (_data, variables) => {
      if (variables.senderMobile) {
        await invalidate(variables.senderMobile);
      }
    },
  });
};
