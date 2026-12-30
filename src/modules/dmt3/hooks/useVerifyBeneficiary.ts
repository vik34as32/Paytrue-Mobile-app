import { useMutation } from '@tanstack/react-query';
import { useInvalidateDmt3Beneficiaries } from '@/modules/dmt3/hooks/useBeneficiaries';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';

export interface VerifyBeneficiaryInput {
  beneficiaryId: string;
  remitterMobile?: string;
}

/** dmt3 verify — beneficiaryId only (no OTP / bio). */
export const useVerifyBeneficiary = () => {
  const invalidate = useInvalidateDmt3Beneficiaries();

  return useMutation({
    mutationFn: (input: VerifyBeneficiaryInput) =>
      dmt3Service.verifyBeneficiary({
        beneficiaryId: input.beneficiaryId,
      }),
    onSuccess: async (_data, variables) => {
      if (variables.remitterMobile) {
        await invalidate(variables.remitterMobile);
      }
    },
  });
};
