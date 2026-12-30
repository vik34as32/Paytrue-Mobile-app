import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { mpinQueryKeys } from '@/lib/queryClient';
import { mpinService } from '@/modules/mpin/services/mpin.service';
import type {
  ChangeMpinPayload,
  CreateMpinPayload,
  VerifyMpinPayload,
} from '@/modules/mpin/types';

export const useMpinStatus = (enabled = true) =>
  useQuery({
    queryKey: mpinQueryKeys.status(),
    queryFn: () => mpinService.getStatus(),
    enabled,
    staleTime: 30_000,
    retry: 1,
  });

export const useInvalidateMpinStatus = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: mpinQueryKeys.all });
};

export const useCreateMpin = () => {
  const invalidate = useInvalidateMpinStatus();
  return useMutation({
    mutationFn: (payload: CreateMpinPayload) => mpinService.create(payload),
    onSuccess: async () => {
      await invalidate();
    },
  });
};

export const useChangeMpin = () => {
  const invalidate = useInvalidateMpinStatus();
  return useMutation({
    mutationFn: (payload: ChangeMpinPayload) => mpinService.change(payload),
    onSuccess: async () => {
      await invalidate();
    },
  });
};

export const useVerifyMpin = () =>
  useMutation({
    mutationFn: (payload: VerifyMpinPayload) => mpinService.verify(payload),
    retry: 0,
  });

/** Alias — preferred name for DMT / AEPS / UPI ATM integrations. */
export const useVerifyMPIN = useVerifyMpin;

export const useForgotMpin = () =>
  useMutation({
    mutationFn: (mobile: string) => mpinService.forgotMpin({ mobile }),
  });

export const useVerifyForgotMpinOtp = () =>
  useMutation({
    mutationFn: (payload: { mobile: string; otp: string }) =>
      mpinService.verifyForgotMpinOtp(payload),
  });

export const useResetForgotMpin = () => {
  const invalidate = useInvalidateMpinStatus();
  return useMutation({
    mutationFn: (payload: {
      resetToken: string;
      newMpin: string;
      confirmMpin: string;
    }) => mpinService.resetForgotMpin(payload),
    onSuccess: async () => {
      await invalidate();
    },
  });
};
