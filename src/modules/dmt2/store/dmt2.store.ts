import { create } from 'zustand';
import type {
  BankVerificationResult,
  Beneficiary,
  Dmt2OtpPurpose,
  Dmt2WorkflowStep,
  Remitter,
  TransferChargeBreakdown,
  TransferMode,
  TransferReceipt,
} from '@/modules/dmt2/types';

interface Dmt2State {
  walletBalance: number;
  remitter: Remitter | null;
  beneficiaries: Beneficiary[];
  selectedBeneficiary: Beneficiary | null;
  pendingMobile: string;
  pendingName: string;
  pendingEmail: string;
  referenceKey: string;
  workflowStep: Dmt2WorkflowStep;
  otpPurpose: Dmt2OtpPurpose;
  otpReference: string;
  /** Ephemeral verified MPIN — clear after payout. Never log. */
  pendingTransferMpin: string;
  /** Stable client key for current payout attempt. */
  idempotencyKey: string;
  pendingBeneficiaryId: string;
  bankVerification: BankVerificationResult | null;
  transferMode: TransferMode;
  transferAmount: string;
  transferRemarks: string;
  charges: TransferChargeBreakdown | null;
  mpinVerified: boolean;
  txnReference: string;
  receipt: TransferReceipt | null;
  toastMessage: string | null;
  setWalletBalance: (balance: number) => void;
  setRemitter: (remitter: Remitter | null) => void;
  setBeneficiaries: (items: Beneficiary[]) => void;
  setSelectedBeneficiary: (item: Beneficiary | null) => void;
  setPendingRegistration: (
    mobile: string,
    name?: string,
    email?: string,
  ) => void;
  setReferenceKey: (key: string) => void;
  setWorkflowStep: (step: Dmt2WorkflowStep) => void;
  setOtpContext: (purpose: Dmt2OtpPurpose, reference: string) => void;
  setPendingTransferMpin: (mpin: string) => void;
  setIdempotencyKey: (key: string) => void;
  ensureIdempotencyKey: () => string;
  setPendingBeneficiaryId: (id: string) => void;
  setBankVerification: (result: BankVerificationResult | null) => void;
  setTransferDraft: (payload: {
    mode: TransferMode;
    amount: string;
    remarks: string;
  }) => void;
  setCharges: (charges: TransferChargeBreakdown | null) => void;
  setMpinVerified: (value: boolean) => void;
  setTxnReference: (reference: string) => void;
  setReceipt: (receipt: TransferReceipt | null) => void;
  showToast: (message: string) => void;
  clearToast: () => void;
  resetTransferFlow: () => void;
  resetSession: () => void;
}

const makeIdempotencyKey = (): string =>
  `DMT2-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export const useDmt2Store = create<Dmt2State>((set, get) => ({
  walletBalance: 0,
  remitter: null,
  beneficiaries: [],
  selectedBeneficiary: null,
  pendingMobile: '',
  pendingName: '',
  pendingEmail: '',
  referenceKey: '',
  workflowStep: 'search',
  otpPurpose: 'registration',
  otpReference: '',
  pendingTransferMpin: '',
  idempotencyKey: '',
  pendingBeneficiaryId: '',
  bankVerification: null,
  transferMode: 'IMPS',
  transferAmount: '',
  transferRemarks: '',
  charges: null,
  mpinVerified: false,
  txnReference: '',
  receipt: null,
  toastMessage: null,
  setWalletBalance: balance => set({ walletBalance: balance }),
  setRemitter: remitter => set({ remitter }),
  setBeneficiaries: items => set({ beneficiaries: items }),
  setSelectedBeneficiary: item => set({ selectedBeneficiary: item }),
  setPendingRegistration: (mobile, name = '', email = '') =>
    set({ pendingMobile: mobile, pendingName: name, pendingEmail: email }),
  setReferenceKey: key => set({ referenceKey: key }),
  setWorkflowStep: step => set({ workflowStep: step }),
  setOtpContext: (purpose, reference) =>
    set({ otpPurpose: purpose, otpReference: reference }),
  setPendingTransferMpin: mpin => set({ pendingTransferMpin: mpin }),
  setIdempotencyKey: key => set({ idempotencyKey: key }),
  ensureIdempotencyKey: () => {
    const existing = get().idempotencyKey;
    if (existing) {
      return existing;
    }
    const key = makeIdempotencyKey();
    set({ idempotencyKey: key });
    return key;
  },
  setPendingBeneficiaryId: id => set({ pendingBeneficiaryId: id }),
  setBankVerification: result => set({ bankVerification: result }),
  setTransferDraft: payload =>
    set({
      transferMode: payload.mode,
      transferAmount: payload.amount,
      transferRemarks: payload.remarks,
    }),
  setCharges: charges => set({ charges }),
  setMpinVerified: value => set({ mpinVerified: value }),
  setTxnReference: reference => set({ txnReference: reference }),
  setReceipt: receipt => set({ receipt }),
  showToast: message => set({ toastMessage: message }),
  clearToast: () => set({ toastMessage: null }),
  resetTransferFlow: () =>
    set({
      selectedBeneficiary: null,
      transferMode: 'IMPS',
      transferAmount: '',
      transferRemarks: '',
      charges: null,
      mpinVerified: false,
      receipt: null,
      bankVerification: null,
      pendingTransferMpin: '',
      idempotencyKey: '',
      txnReference: '',
    }),
  resetSession: () =>
    set({
      remitter: null,
      beneficiaries: [],
      selectedBeneficiary: null,
      pendingMobile: '',
      pendingName: '',
      pendingEmail: '',
      referenceKey: '',
      workflowStep: 'search',
      otpPurpose: 'registration',
      otpReference: '',
      pendingTransferMpin: '',
      idempotencyKey: '',
      pendingBeneficiaryId: '',
      bankVerification: null,
      transferMode: 'IMPS',
      transferAmount: '',
      transferRemarks: '',
      charges: null,
      mpinVerified: false,
      txnReference: '',
      receipt: null,
    }),
}));
