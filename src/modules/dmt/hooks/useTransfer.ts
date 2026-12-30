import { useMutation } from '@tanstack/react-query';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import type { TransferMode } from '@/modules/dmt/types';

export interface TransferInput {
  senderMobile: string;
  beneficiaryId: string;
  amount: number;
  transferMode: TransferMode;
  remarks?: string;
  referenceKey?: string;
  otp?: string;
  mpin: string;
}

/**
 * POST /api/v1/dmt/transfer/imps or /transfer/neft
 * Routed by transferMode inside dmtService.transfer (payload unchanged).
 */
export const useTransfer = () =>
  useMutation({
    mutationFn: (input: TransferInput) => dmtService.transfer(input),
  });
