import { create } from 'zustand';
import { AEPS_RETAILER } from '@/modules/aeps/constants/aepsData';
import type {
  AepsBank,
  AepsProvider,
  AepsRetailerProfile,
  AepsServiceType,
  AepsTransaction,
  AepsTxnResult,
  BiometricDeviceType,
} from '@/modules/aeps/types';

interface AepsState {
  provider: AepsProvider;
  selectedDevice: BiometricDeviceType | null;
  rdPackageName: string | null;
  lastPidData: string | null;
  deviceReady: boolean;
  authenticated: boolean;
  walletBalance: number;
  retailer: AepsRetailerProfile;
  recentTransactions: AepsTransaction[];
  banks: AepsBank[];
  activeService: AepsServiceType | null;
  selectedBankId: string | null;
  selectedBankIin: string;
  aadhaarNumber: string;
  customerMobile: string;
  amount: string;
  /** OTP / txn-scoped reference (cash withdrawal OTP). */
  referenceKey: string;
  /** Merchant daily-login reference — required for Balance Enquiry etc. */
  merchantReferenceKey: string;
  externalRef: string;
  lastTxnResult: AepsTxnResult | null;
  healthMessage: string;
  pendingLaunchService: AepsServiceType | null;
  /** Survives Mantra activity pause/resume — do not keep this only in screen useState. */
  balanceEnquiryPhase: 'idle' | 'connecting' | 'capturing' | 'checking';
  balanceEnquiryError: string | null;
  setProvider: (provider: AepsProvider) => void;
  setSelectedDevice: (device: BiometricDeviceType | null) => void;
  setRdPackageName: (packageName: string | null) => void;
  setLastPidData: (pidData: string | null) => void;
  setDeviceReady: (ready: boolean) => void;
  setAuthenticated: (value: boolean) => void;
  setRetailer: (retailer: AepsRetailerProfile) => void;
  setWalletBalance: (balance: number) => void;
  setBanks: (banks: AepsBank[]) => void;
  setRecentTransactions: (items: AepsTransaction[]) => void;
  setActiveService: (service: AepsServiceType | null) => void;
  setSelectedBank: (bankId: string | null, iin?: string) => void;
  setAadhaarNumber: (aadhaar: string) => void;
  setCustomerMobile: (mobile: string) => void;
  setAmount: (amount: string) => void;
  setReferenceKey: (key: string) => void;
  setMerchantReferenceKey: (key: string) => void;
  setExternalRef: (ref: string) => void;
  setLastTxnResult: (result: AepsTxnResult | null) => void;
  setHealthMessage: (message: string) => void;
  setPendingLaunchService: (service: AepsServiceType | null) => void;
  setBalanceEnquiryPhase: (
    phase: 'idle' | 'connecting' | 'capturing' | 'checking',
  ) => void;
  setBalanceEnquiryError: (message: string | null) => void;
  resetAuth: () => void;
  resetTxnDraft: () => void;
  resetSession: () => void;
}

export const useAepsStore = create<AepsState>(set => ({
  provider: 'nsdl',
  selectedDevice: null,
  rdPackageName: null,
  lastPidData: null,
  deviceReady: false,
  authenticated: false,
  walletBalance: 0,
  retailer: AEPS_RETAILER,
  recentTransactions: [],
  banks: [],
  activeService: null,
  selectedBankId: null,
  selectedBankIin: '',
  aadhaarNumber: '',
  customerMobile: '',
  amount: '',
  referenceKey: '',
  merchantReferenceKey: '',
  externalRef: '',
  lastTxnResult: null,
  healthMessage: '',
  pendingLaunchService: null,
  balanceEnquiryPhase: 'idle',
  balanceEnquiryError: null,
  setProvider: provider => set({ provider }),
  setSelectedDevice: device => set({ selectedDevice: device }),
  setRdPackageName: packageName => set({ rdPackageName: packageName }),
  setLastPidData: pidData => set({ lastPidData: pidData }),
  setDeviceReady: ready => set({ deviceReady: ready }),
  setAuthenticated: value => set({ authenticated: value }),
  setRetailer: retailer => set({ retailer }),
  setWalletBalance: balance => set({ walletBalance: balance }),
  setBanks: banks => set({ banks }),
  setRecentTransactions: items => set({ recentTransactions: items }),
  setActiveService: service => set({ activeService: service }),
  setSelectedBank: (bankId, iin = '') =>
    set({ selectedBankId: bankId, selectedBankIin: iin }),
  setAadhaarNumber: aadhaar => set({ aadhaarNumber: aadhaar }),
  setCustomerMobile: mobile => set({ customerMobile: mobile }),
  setAmount: amount => set({ amount }),
  setReferenceKey: key => set({ referenceKey: key }),
  setMerchantReferenceKey: key => set({ merchantReferenceKey: key }),
  setExternalRef: ref => set({ externalRef: ref }),
  setLastTxnResult: result => set({ lastTxnResult: result }),
  setHealthMessage: message => set({ healthMessage: message }),
  setPendingLaunchService: service => set({ pendingLaunchService: service }),
  setBalanceEnquiryPhase: phase => set({ balanceEnquiryPhase: phase }),
  setBalanceEnquiryError: message => set({ balanceEnquiryError: message }),
  resetAuth: () =>
    set({
      selectedDevice: null,
      rdPackageName: null,
      lastPidData: null,
      deviceReady: false,
      authenticated: false,
      activeService: null,
      selectedBankId: null,
      selectedBankIin: '',
      aadhaarNumber: '',
      customerMobile: '',
      amount: '',
      referenceKey: '',
      merchantReferenceKey: '',
      externalRef: '',
      lastTxnResult: null,
      balanceEnquiryPhase: 'idle',
      balanceEnquiryError: null,
    }),
  resetTxnDraft: () =>
    set({
      activeService: null,
      selectedBankId: null,
      selectedBankIin: '',
      aadhaarNumber: '',
      customerMobile: '',
      amount: '',
      referenceKey: '',
      // keep merchantReferenceKey — required for subsequent AEPS txns
      lastPidData: null,
      lastTxnResult: null,
      externalRef: '',
      balanceEnquiryPhase: 'idle',
      balanceEnquiryError: null,
    }),
  resetSession: () =>
    set({
      provider: 'nsdl',
      selectedDevice: null,
      rdPackageName: null,
      lastPidData: null,
      deviceReady: false,
      authenticated: false,
      activeService: null,
      selectedBankId: null,
      selectedBankIin: '',
      aadhaarNumber: '',
      customerMobile: '',
      amount: '',
      referenceKey: '',
      merchantReferenceKey: '',
      externalRef: '',
      lastTxnResult: null,
      walletBalance: 0,
      recentTransactions: [],
      banks: [],
      healthMessage: '',
      pendingLaunchService: null,
      balanceEnquiryPhase: 'idle',
      balanceEnquiryError: null,
    }),
}));
