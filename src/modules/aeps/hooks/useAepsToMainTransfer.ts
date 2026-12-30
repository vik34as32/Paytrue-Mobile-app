import { useCallback, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/common/AppToast';
import { aepsQueryKeys } from '@/lib/queryClient';
import {
  reverseAepsToMain,
  type AepsReverseTransferResult,
} from '@/services/wallet/getAepsWalletBalance';
import { refreshUserProfile } from '@/services/refreshUserProfile';
import { getErrorMessage } from '@/utils/error';

export const useAepsToMainTransfer = () => {
  const queryClient = useQueryClient();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [lastTransfer, setLastTransfer] =
    useState<AepsReverseTransferResult | null>(null);

  const mutation = useMutation({
    mutationFn: reverseAepsToMain,
    onSuccess: async result => {
      setLastTransfer(result);
      setSheetOpen(false);
      await queryClient.refetchQueries({
        queryKey: aepsQueryKeys.tripleBalances(),
      });
      void refreshUserProfile({ includeAepsWallet: false, includeLedger: true });
      showToast('Amount moved to Main wallet', 'success');
    },
  });

  const openSheet = useCallback(() => {
    if (mutation.isPending) {
      return;
    }
    setSheetOpen(true);
  }, [mutation.isPending]);

  const closeSheet = useCallback(() => {
    if (mutation.isPending) {
      return;
    }
    setSheetOpen(false);
  }, [mutation.isPending]);

  const submit = useCallback(
    async (amount: number, remarks?: string): Promise<boolean> => {
      if (mutation.isPending) {
        return false;
      }

      try {
        await mutation.mutateAsync({
          amount,
          remarks: remarks?.trim() || 'AEPS → Main wallet transfer',
        });
        return true;
      } catch (error) {
        showToast(
          getErrorMessage(error, 'Unable to transfer AEPS wallet'),
          'error',
        );
        return false;
      }
    },
    [mutation],
  );

  const dismissSuccess = useCallback(() => {
    setLastTransfer(null);
  }, []);

  return {
    sheetOpen,
    transferring: mutation.isPending,
    lastTransfer,
    openSheet,
    closeSheet,
    submit,
    dismissSuccess,
  };
};
