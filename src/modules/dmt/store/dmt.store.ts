import { create } from 'zustand';
import type {
  BankVerificationResult,
  Beneficiary,
  DmtOtpPurpose,
  DmtWorkflowStep,
  Remitter,
  TransferChargeBreakdown,
  TransferMode,
  TransferReceipt,
} from '@/modules/dmt/types';

interface DmtState {
  walletBalance: number;
  remitter: Remitter | null;
  beneficiaries: Beneficiary[];
  selectedBeneficiary: Beneficiary | null;
  pendingMobile: string;
  pendingAadhaar: string;
  referenceKey: string;
  kycStatus: string;
  requiresBio: boolean;
  pidOptionsXml: string;
  workflowStep: DmtWorkflowStep;
  otpPurpose: DmtOtpPurpose;
  otpReference: string;
  pendingTransferOtp: string;
  /** Ephemeral verified MPIN for IMPS/NEFT transfer payload — clear after use. */
  pendingTransferMpin: string;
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
  setPendingRegistration: (mobile: string, aadhaar: string) => void;
  setReferenceKey: (key: string) => void;
  setKycGate: (status: string, requiresBio: boolean) => void;
  setPidOptionsXml: (xml: string) => void;
  setWorkflowStep: (step: DmtWorkflowStep) => void;
  setOtpContext: (purpose: DmtOtpPurpose, reference: string) => void;
  setPendingTransferOtp: (otp: string) => void;
  setPendingTransferMpin: (mpin: string) => void;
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

export const useDmtStore = create<DmtState>(set => ({
  walletBalance: 0,
  remitter: null,
  beneficiaries: [],
  selectedBeneficiary: null,
  pendingMobile: '',
  pendingAadhaar: '',
  referenceKey: '',
  kycStatus: '',
  requiresBio: false,
  pidOptionsXml: '',
  workflowStep: 'search',
  otpPurpose: 'registration',
  otpReference: '',
  pendingTransferOtp: '',
  pendingTransferMpin: '',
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
  setPendingRegistration: (mobile, aadhaar) =>
    set({ pendingMobile: mobile, pendingAadhaar: aadhaar }),
  setReferenceKey: key => set({ referenceKey: key }),
  setKycGate: (status, requiresBio) => set({ kycStatus: status, requiresBio }),
  setPidOptionsXml: xml => set({ pidOptionsXml: xml }),
  setWorkflowStep: step => set({ workflowStep: step }),
  setOtpContext: (purpose, reference) =>
    set({ otpPurpose: purpose, otpReference: reference }),
  setPendingTransferOtp: otp => set({ pendingTransferOtp: otp }),
  setPendingTransferMpin: mpin => set({ pendingTransferMpin: mpin }),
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
      pendingTransferOtp: '',
      pendingTransferMpin: '',
      txnReference: '',
    }),
  resetSession: () =>
    set({
      remitter: null,
      beneficiaries: [],
      selectedBeneficiary: null,
      pendingMobile: '',
      pendingAadhaar: '',
      referenceKey: '',
      kycStatus: '',
      requiresBio: false,
      pidOptionsXml: '',
      workflowStep: 'search',
      otpPurpose: 'registration',
      otpReference: '',
      pendingTransferOtp: '',
      pendingTransferMpin: '',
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
