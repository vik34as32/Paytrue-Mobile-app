import { create } from 'zustand';
import type { UpiAtmQrResponse } from '@/modules/aeps/services/upiAtm.service';
import type { UpiAtmStatusResult } from '@/modules/aeps/types/upiAtm.types';
import {
  isUpiAtmFailed,
  isUpiAtmSuccess,
} from '@/modules/aeps/types/upiAtm.types';

export const UPI_ATM_MIN_AMOUNT = 100;
export const UPI_ATM_MAX_AMOUNT = 25000;

export type UpiAtmOutcome = 'SUCCESS' | 'FAILED' | 'EXPIRED' | null;

interface UpiAtmState {
  mobile: string;
  amount: number;
  qrImage: string;
  txnId: string;
  providerReference: string;
  status: string;
  expiryDt: string;
  displayExpirySec: number;
  /** Epoch ms when countdown should hit zero */
  expiresAt: number | null;
  externalRef: string;
  completedAt: string | null;
  outcome: UpiAtmOutcome;
  failureReason: string;
  responseMessage: string;
  remarks: string;
  rrn: string;
  referenceId: string;
  walletSettlementStatus: string;
  charges: number;
  gst: number;
  commission: number;
  transferAmount: number;
  creditedAmount: number;
  setMobile: (mobile: string) => void;
  setAmount: (amount: number) => void;
  setQrResponse: (response: UpiAtmQrResponse) => void;
  applyStatusResult: (result: UpiAtmStatusResult) => void;
  markTimeoutFailed: () => void;
  markExpired: () => void;
  clearQr: () => void;
  /** Hide QR image only — keep txn metadata for success/fail screens. */
  hideQrImage: () => void;
  reset: () => void;
}

const emptyTxnFields = {
  qrImage: '',
  txnId: '',
  providerReference: '',
  status: '',
  expiryDt: '',
  displayExpirySec: 0,
  expiresAt: null as number | null,
  externalRef: '',
  completedAt: null as string | null,
  outcome: null as UpiAtmOutcome,
  failureReason: '',
  responseMessage: '',
  remarks: '',
  rrn: '',
  referenceId: '',
  walletSettlementStatus: '',
  charges: 0,
  gst: 0,
  commission: 0,
  transferAmount: 0,
  creditedAmount: 0,
};

export const useUpiAtmStore = create<UpiAtmState>(set => ({
  mobile: '',
  amount: 0,
  ...emptyTxnFields,
  setMobile: mobile => set({ mobile }),
  setAmount: amount => set({ amount }),
  setQrResponse: response =>
    set({
      qrImage: response.qrImage,
      amount: response.amount || 0,
      txnId: response.txnId,
      providerReference: response.providerReference,
      status: response.status || 'PENDING',
      expiryDt: response.expiryDt,
      displayExpirySec: response.displayExpirySec,
      expiresAt: Date.now() + response.displayExpirySec * 1000,
      externalRef: response.externalRef,
      referenceId: response.referenceId || response.externalRef,
      completedAt: null,
      outcome: null,
      failureReason: '',
      responseMessage: '',
      remarks: '',
      rrn: '',
      walletSettlementStatus: '',
      charges: 0,
      gst: 0,
      commission: 0,
      transferAmount: 0,
      creditedAmount: 0,
    }),
  applyStatusResult: result => {
    const success = isUpiAtmSuccess(result.status);
    const failed = isUpiAtmFailed(result.status);
    const expired =
      result.status.trim().toUpperCase() === 'EXPIRED' ||
      result.status.trim().toUpperCase() === 'TIMEOUT';
    set(state => ({
      status: result.status || state.status,
      txnId: result.txnId || state.txnId,
      providerReference: result.providerReference || state.providerReference,
      referenceId: result.referenceId || state.referenceId || state.externalRef,
      rrn: result.rrn || state.rrn,
      amount: result.amount || state.amount,
      mobile: result.customerMobile || state.mobile,
      responseMessage: result.responseMessage || state.responseMessage,
      remarks: result.remarks || state.remarks,
      walletSettlementStatus:
        result.walletSettlementStatus || state.walletSettlementStatus,
      charges: result.charges || state.charges,
      gst: result.gst || state.gst,
      commission: result.commission || state.commission,
      transferAmount: result.transferAmount || state.transferAmount,
      creditedAmount: result.creditedAmount || state.creditedAmount,
      failureReason:
        result.failureReason ||
        (failed
          ? result.responseMessage ||
            result.remarks ||
            state.failureReason
          : state.failureReason),
      completedAt:
        result.completedAt ||
        (success || failed ? new Date().toISOString() : state.completedAt),
      // PENDING / in-progress → keep outcome null so QR stays visible
      outcome: success
        ? 'SUCCESS'
        : expired
          ? 'EXPIRED'
          : failed
            ? 'FAILED'
            : state.outcome,
    }));
  },
  markTimeoutFailed: () =>
    set({
      status: 'EXPIRED',
      outcome: 'EXPIRED',
      failureReason: 'Payment Expired',
      responseMessage: 'QR expired before payment was completed',
      completedAt: new Date().toISOString(),
    }),
  markExpired: () =>
    set({
      status: 'EXPIRED',
      outcome: 'EXPIRED',
      failureReason: 'Payment Expired',
      responseMessage: 'QR expired before payment was completed',
      completedAt: new Date().toISOString(),
    }),
  clearQr: () => set({ ...emptyTxnFields }),
  hideQrImage: () => set({ qrImage: '' }),
  reset: () =>
    set({
      mobile: '',
      amount: 0,
      ...emptyTxnFields,
    }),
}));
