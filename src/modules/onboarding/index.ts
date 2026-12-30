export type {
  RetailerBiometricStatus,
  RetailerBiometricStatusCode,
  MiniKycStatus,
  OnboardingRoute,
  OnboardingGateResult,
} from '@/modules/onboarding/types';

export { biometricApi } from '@/modules/onboarding/api/biometricApi';
export { miniKycApi } from '@/modules/onboarding/api/miniKycApi';
export { biometricService } from '@/modules/onboarding/services/biometric.service';
export { miniKycService } from '@/modules/onboarding/services/miniKyc.service';

export { useBiometricStatus, useInvalidateBiometricStatus } from '@/modules/onboarding/hooks/useBiometricStatus';
export { useMiniKycStatus, useInvalidateMiniKycStatus } from '@/modules/onboarding/hooks/useMiniKycStatus';
export { useOnboardingGate } from '@/modules/onboarding/hooks/useOnboardingGate';

export { LockedServiceCard } from '@/modules/onboarding/components/LockedServiceCard';
export { VerifiedBadge } from '@/modules/onboarding/components/VerifiedBadge';
export { StatusCard } from '@/modules/onboarding/components/StatusCard';
export { ServiceLockOverlay } from '@/modules/onboarding/components/ServiceLockOverlay';
export { OnboardingSkeleton } from '@/modules/onboarding/components/OnboardingSkeleton';
export { OnboardingShell } from '@/modules/onboarding/components/OnboardingShell';

export { MiniKycScreen } from '@/modules/onboarding/screens/MiniKycScreen';
export { RegisterBiometricScreen } from '@/modules/onboarding/screens/RegisterBiometricScreen';
export { BiometricPendingScreen } from '@/modules/onboarding/screens/BiometricPendingScreen';
export { ApprovalPendingScreen } from '@/modules/onboarding/screens/ApprovalPendingScreen';
export { BiometricStatusScreen } from '@/modules/onboarding/screens/BiometricStatusScreen';

export {
  resolveOnboardingRoute,
  buildOnboardingGate,
  isMiniKycCompleteStatus,
} from '@/modules/onboarding/utils/onboardingRoute';
