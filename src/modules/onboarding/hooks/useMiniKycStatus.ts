import { useQuery, useQueryClient } from '@tanstack/react-query';
import { onboardingQueryKeys } from '@/lib/queryClient';
import { miniKycService } from '@/modules/onboarding/services/miniKyc.service';

export const useMiniKycStatus = (enabled = true) =>
  useQuery({
    queryKey: onboardingQueryKeys.miniKyc(),
    queryFn: () => miniKycService.getStatus(),
    enabled,
    staleTime: 30_000,
    retry: 1,
  });

export const useInvalidateMiniKycStatus = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: onboardingQueryKeys.miniKyc(),
    });
};
