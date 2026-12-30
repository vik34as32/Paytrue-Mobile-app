import { QueryClient } from '@tanstack/react-query';
import { isRateLimitedError } from '@/utils/error';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (isRateLimitedError(error)) {
          return false;
        }
        return failureCount < 1;
      },
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const upiAtmQueryKeys = {
  all: ['upi-atm'] as const,
  history: (params: Record<string, unknown>) =>
    [...upiAtmQueryKeys.all, 'history', params] as const,
  status: (params: Record<string, unknown>) =>
    [...upiAtmQueryKeys.all, 'status', params] as const,
};

export const aepsQueryKeys = {
  all: ['aeps'] as const,
  health: () => [...aepsQueryKeys.all, 'health'] as const,
  banks: () => [...aepsQueryKeys.all, 'banks'] as const,
  walletBalance: () => [...aepsQueryKeys.all, 'wallet-balance'] as const,
  tripleBalances: () => [...aepsQueryKeys.all, 'triple-balances'] as const,
  ledger: (params?: Record<string, unknown>) =>
    [...aepsQueryKeys.all, 'ledger', params ?? {}] as const,
  ledgerDetail: (referenceId: string) =>
    [...aepsQueryKeys.all, 'ledger', referenceId] as const,
};

export const dmtQueryKeys = {
  all: ['dmt'] as const,
  remitter: (mobile: string) => [...dmtQueryKeys.all, 'remitter', mobile] as const,
  beneficiaries: (mobile: string) =>
    [...dmtQueryKeys.all, 'beneficiaries', mobile] as const,
  banks: () => [...dmtQueryKeys.all, 'banks'] as const,
};

export const dmt2QueryKeys = {
  all: ['dmt2'] as const,
  remitter: (mobile: string) =>
    [...dmt2QueryKeys.all, 'remitter', mobile] as const,
  beneficiaries: (mobile: string) =>
    [...dmt2QueryKeys.all, 'beneficiaries', mobile] as const,
  transactions: (params?: Record<string, unknown>) =>
    [...dmt2QueryKeys.all, 'transactions', params ?? {}] as const,
};

export const dmt3QueryKeys = {
  all: ['dmt3'] as const,
  remitter: (mobile: string) =>
    [...dmt3QueryKeys.all, 'remitter', mobile] as const,
  beneficiaries: (mobile: string) =>
    [...dmt3QueryKeys.all, 'beneficiaries', mobile] as const,
  banks: () => [...dmt3QueryKeys.all, 'banks'] as const,
  transactions: (params?: Record<string, unknown>) =>
    [...dmt3QueryKeys.all, 'transactions', params ?? {}] as const,
};

export const profileQueryKeys = {
  all: ['profile'] as const,
  me: () => [...profileQueryKeys.all, 'me'] as const,
};

export const mpinQueryKeys = {
  all: ['mpin'] as const,
  status: () => [...mpinQueryKeys.all, 'status'] as const,
};

export const onboardingQueryKeys = {
  all: ['onboarding'] as const,
  miniKyc: () => [...onboardingQueryKeys.all, 'mini-kyc'] as const,
  biometric: () => [...onboardingQueryKeys.all, 'biometric'] as const,
  gate: () => [...onboardingQueryKeys.all, 'gate'] as const,
};

export const walletTransferQueryKeys = {
  all: ['wallet-transfer'] as const,
  users: (role: string, search: string) =>
    [...walletTransferQueryKeys.all, 'users', role, search] as const,
  history: (search: string) =>
    [...walletTransferQueryKeys.all, 'history', search] as const,
};
