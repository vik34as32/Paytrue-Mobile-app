import { useMutation } from '@tanstack/react-query';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import type { TransferMode } from '@/modules/dmt/types';

export interface GenerateTransferOtpInput {
  senderMobile: string;
  amount: number;
  referenceKey?: string;
  transferMode?: TransferMode;
}

export interface VerifyTransactionOtpInput {
  senderMobile: string;
  otp: string;
  referenceKey: string;
  amount?: number;
  transferMode?: TransferMode;
}

/** POST /api/v1/dmt/transaction/generate-otp */
export const useGenerateTransferOtp = () =>
  useMutation({
    mutationFn: (input: GenerateTransferOtpInput) =>
      dmtService.generateTransferOtp(
        input.senderMobile,
        input.amount,
        input.referenceKey,
        input.transferMode,
      ),
  });

/**
 * POST /api/v1/dmt/transaction/verify-otp
 * Body: { senderMobile, otp, referenceKey, amount? }
 */
export const useVerifyTransactionOtp = () =>
  useMutation({
    mutationFn: (input: VerifyTransactionOtpInput) =>
      dmtService.verifyTransferOtp(input),
  });
