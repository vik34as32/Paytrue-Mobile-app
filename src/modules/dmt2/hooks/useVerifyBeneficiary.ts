import { useMutation } from '@tanstack/react-query';
import { useInvalidateDmt2Beneficiaries } from '@/modules/dmt2/hooks/useBeneficiaries';
import { dmt2Service } from '@/modules/dmt2/services/dmt2.service';

export interface VerifyBeneficiaryInput {
  beneficiaryId: string;
  remitterMobile?: string;
}

/** DMT2 verify — beneficiaryId only (no OTP / bio). */
export const useVerifyBeneficiary = () => {
  const invalidate = useInvalidateDmt2Beneficiaries();

  return useMutation({
    mutationFn: (input: VerifyBeneficiaryInput) =>
      dmt2Service.verifyBeneficiary({
        beneficiaryId: input.beneficiaryId,
      }),
    onSuccess: async (_data, variables) => {
      if (variables.remitterMobile) {
        await invalidate(variables.remitterMobile);
      }
    },
  });
};
