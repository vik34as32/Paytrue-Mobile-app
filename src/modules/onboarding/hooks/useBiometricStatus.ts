import { useQuery, useQueryClient } from '@tanstack/react-query';
import { onboardingQueryKeys } from '@/lib/queryClient';
import { biometricService } from '@/modules/onboarding/services/biometric.service';

export const useBiometricStatus = (enabled = true) =>
  useQuery({
    queryKey: onboardingQueryKeys.biometric(),
    queryFn: () => biometricService.getStatus(),
    enabled,
    staleTime: 30_000,
    retry: 1,
  });

export const useInvalidateBiometricStatus = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: onboardingQueryKeys.biometric(),
    });
};
