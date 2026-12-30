import { useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import type { TransferMode } from '@/modules/dmt3/types';

export interface Dmt3PayoutInput {
  beneficiaryId: string;
  amount: number;
  transferMode: TransferMode;
  mpin: string;
  remitterMobile: string;
  payerName?: string;
  remarks?: string;
  idempotencyKey: string;
}

export const useTransfer = () => {
  return useMutation({
    mutationFn: (input: Dmt3PayoutInput) => dmt3Service.payout(input),
  });
};

export const useCalculateCharges = () => {
  return useCallback(
    (amount: number, mode: TransferMode) =>
      dmt3Service.calculateCharges(amount, mode),
    [],
  );
};
