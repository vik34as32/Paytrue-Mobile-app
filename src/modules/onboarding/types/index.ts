export type RetailerBiometricStatusCode =
  | 'NOT_REGISTERED'
  | 'PENDING'
  | 'APPROVAL_PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'UNKNOWN';

export interface RetailerBiometricStatus {
  status: RetailerBiometricStatusCode;
  rawStatus: string;
  message: string;
  reason: string;
  estimatedTime: string;
  servicesUnlocked: boolean;
  raw: Record<string, unknown>;
}

export interface MiniKycStatus {
  status: string;
  isComplete: boolean;
  message: string;
  raw: Record<string, unknown>;
}

export type OnboardingRoute =
  | 'MiniKyc'
  | 'CreateMpin'
  | 'RegisterBiometric'
  | 'BiometricPending'
  | 'ApprovalPending'
  | 'Home';

export interface OnboardingGateResult {
  route: OnboardingRoute;
  miniKycComplete: boolean;
  mpinCreated: boolean;
  biometricStatus: RetailerBiometricStatusCode;
  servicesLocked: boolean;
  verifiedRetailer: boolean;
}
