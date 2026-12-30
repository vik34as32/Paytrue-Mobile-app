import { useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { dmt2Service } from '@/modules/dmt2/services/dmt2.service';
import type { TransferMode } from '@/modules/dmt2/types';

export interface Dmt2PayoutInput {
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
    mutationFn: (input: Dmt2PayoutInput) => dmt2Service.payout(input),
  });
};

export const useCalculateCharges = () => {
  return useCallback(
    (amount: number, mode: TransferMode) =>
      dmt2Service.calculateCharges(amount, mode),
    [],
  );
};
