import { miniKycApi } from '@/modules/onboarding/api/miniKycApi';
import type { MiniKycStatus } from '@/modules/onboarding/types';
import { isMiniKycCompleteStatus } from '@/modules/onboarding/utils/onboardingRoute';
import { getErrorMessage } from '@/utils/error';

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
};

export const miniKycService = {
  async getStatus(): Promise<MiniKycStatus> {
    try {
      const profile = await miniKycApi.getStatusFromProfile();
      const root = asRecord(profile) || {};
      const kyc = asRecord(root.kyc) || asRecord(root.KYC);

      const status = pickString(
        kyc?.miniKycStatus,
        kyc?.miniKyc,
        root.miniKycStatus,
        root.mini_kyc_status,
        kyc?.status,
        root.kycStatus,
        'PENDING',
      ).toUpperCase();

      return {
        status,
        isComplete: isMiniKycCompleteStatus(status),
        message: isMiniKycCompleteStatus(status)
          ? 'Mini KYC completed'
          : 'Complete Mini KYC to continue activation',
        raw: root,
      };
    } catch (error) {
      throw new Error(
        getErrorMessage(error, 'Unable to load Mini KYC status'),
      );
    }
  },
};
