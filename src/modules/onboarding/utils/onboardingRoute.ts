import type {
  OnboardingGateResult,
  OnboardingRoute,
  RetailerBiometricStatusCode,
} from '@/modules/onboarding/types';

export const isMiniKycCompleteStatus = (status: string): boolean => {
  const normalized = status.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!normalized || normalized === '—' || normalized === '-' || normalized === 'UNKNOWN') {
    return false;
  }
  return (
    normalized === 'APPROVED' ||
    normalized === 'COMPLETED' ||
    normalized === 'COMPLETE' ||
    normalized === 'VERIFIED' ||
    normalized === 'SUCCESS' ||
    normalized === 'DONE' ||
    normalized.includes('APPROVED') ||
    normalized.includes('VERIFIED') ||
    normalized.includes('COMPLETE')
  );
};

export const resolveOnboardingRoute = (input: {
  miniKycComplete: boolean;
  mpinCreated: boolean;
  biometricStatus: RetailerBiometricStatusCode;
}): OnboardingRoute => {
  // Merchant biometric APPROVED → skip Mini KYC gate, go Home (or Create MPIN)
  if (input.biometricStatus === 'APPROVED') {
    if (!input.mpinCreated) {
      return 'CreateMpin';
    }
    return 'Home';
  }

  if (!input.miniKycComplete) {
    return 'MiniKyc';
  }
  if (!input.mpinCreated) {
    return 'CreateMpin';
  }

  switch (input.biometricStatus) {
    case 'PENDING':
      return 'BiometricPending';
    case 'APPROVAL_PENDING':
      return 'ApprovalPending';
    case 'REJECTED':
    case 'NOT_REGISTERED':
    case 'UNKNOWN':
    default:
      return 'RegisterBiometric';
  }
};

export const buildOnboardingGate = (input: {
  miniKycComplete: boolean;
  mpinCreated: boolean;
  biometricStatus: RetailerBiometricStatusCode;
}): OnboardingGateResult => {
  const verifiedRetailer = input.biometricStatus === 'APPROVED';
  // When biometric is APPROVED, treat Mini KYC as satisfied for navigation
  const miniKycComplete = verifiedRetailer ? true : input.miniKycComplete;
  const route = resolveOnboardingRoute({
    ...input,
    miniKycComplete,
  });
  // Unlock cash services only after biometric APPROVED + MPIN
  const servicesLocked = !verifiedRetailer || !input.mpinCreated;

  return {
    route,
    miniKycComplete,
    mpinCreated: input.mpinCreated,
    biometricStatus: input.biometricStatus,
    servicesLocked,
    verifiedRetailer,
  };
};
