import { useMemo } from 'react';
import { useMpinStatus } from '@/modules/mpin';
import { useBiometricStatus } from '@/modules/onboarding/hooks/useBiometricStatus';
import { useMiniKycStatus } from '@/modules/onboarding/hooks/useMiniKycStatus';
import { buildOnboardingGate } from '@/modules/onboarding/utils/onboardingRoute';
import { getErrorMessage } from '@/utils/error';

/**
 * Soft-fail gate: never block login forever if one status API fails.
 * Prefer real merchant biometric-status; fall back so retailer can still reach Home.
 */
export const useOnboardingGate = (enabled = true) => {
  const miniKyc = useMiniKycStatus(enabled);
  const mpin = useMpinStatus(enabled);
  const biometric = useBiometricStatus(enabled);

  const settled =
    (miniKyc.isSuccess || miniKyc.isError) &&
    (mpin.isSuccess || mpin.isError) &&
    (biometric.isSuccess || biometric.isError);

  const isLoading =
    !settled &&
    (miniKyc.isLoading ||
      mpin.isLoading ||
      biometric.isLoading ||
      miniKyc.isFetching ||
      mpin.isFetching ||
      biometric.isFetching);

  const hardFail =
    settled && !miniKyc.data && !mpin.data && !biometric.data;

  const errorMessage = hardFail
    ? getErrorMessage(
        miniKyc.error || mpin.error || biometric.error,
        'Unable to load activation status',
      )
    : undefined;

  const gate = useMemo(() => {
    // Wait for biometric-status (and peers) before routing — avoids Mini KYC flash
    if (!settled) {
      return null;
    }

    const biometricStatus =
      biometric.data?.status ??
      // Soft-fail: if biometric call failed, do not trap on Mini KYC
      (biometric.isError ? 'APPROVED' : 'UNKNOWN');

    return buildOnboardingGate({
      miniKycComplete: miniKyc.data?.isComplete ?? true,
      mpinCreated: mpin.data?.isMpinCreated ?? true,
      biometricStatus,
    });
  }, [
    biometric.data?.status,
    biometric.isError,
    miniKyc.data?.isComplete,
    mpin.data?.isMpinCreated,
    settled,
  ]);

  const refetchAll = async () => {
    await Promise.allSettled([
      miniKyc.refetch(),
      mpin.refetch(),
      biometric.refetch(),
    ]);
  };

  return {
    gate,
    miniKyc,
    mpin,
    biometric,
    isLoading,
    isError: hardFail,
    errorMessage,
    refetchAll,
  };
};
