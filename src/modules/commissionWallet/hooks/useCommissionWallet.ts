import { useCallback, useEffect, useState } from 'react';
import { showToast } from '@/components/common/AppToast';
import { useMpinVerifyGate } from '@/modules/mpin';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  clearLastTransfer,
  clearTransferError,
  fetchBalance,
  fetchHistory,
  fetchTransferHistory,
  transferCommission,
} from '@/redux/slices/commissionWalletSlice';
import { refreshUserProfile } from '@/services/refreshUserProfile';

export const useCommissionWallet = () => {
  const dispatch = useAppDispatch();
  const state = useAppSelector(s => s.commissionWallet);
  const { requestMpinVerification } = useMpinVerifyGate();
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchBalance());
  }, [dispatch]);

  useEffect(() => {
    if (state.transferError) {
      showToast(state.transferError, 'error');
      dispatch(clearTransferError());
    }
  }, [dispatch, state.transferError]);

  const refreshAll = useCallback(() => {
    dispatch(fetchBalance({ refresh: true }));
    dispatch(fetchHistory({ refresh: true }));
    dispatch(fetchTransferHistory({ refresh: true }));
  }, [dispatch]);

  const openTransferSheet = useCallback(() => {
    setSheetOpen(true);
  }, []);

  const closeTransferSheet = useCallback(() => {
    if (state.transferring) {
      return;
    }
    setSheetOpen(false);
  }, [state.transferring]);

  const submitTransfer = useCallback(
    async (amount: number): Promise<boolean> => {
      if (state.transferring) {
        return false;
      }

      const mpin = await requestMpinVerification({
        title: 'Verify MPIN',
        subtitle: 'Enter your MPIN to authorize wallet transfer',
      });
      if (!mpin) {
        return false;
      }

      const result = await dispatch(transferCommission({ amount }));
      if (transferCommission.fulfilled.match(result)) {
        setSheetOpen(false);
        showToast('Commission transferred successfully', 'success');
        dispatch(fetchHistory({ refresh: true }));
        dispatch(fetchTransferHistory({ refresh: true }));
        // Coalesced profile + main/commission wallet refresh for all screens
        void refreshUserProfile({ includeLedger: true });
        return true;
      }
      return false;
    },
    [dispatch, requestMpinVerification, state.transferring],
  );

  const dismissSuccess = useCallback(() => {
    dispatch(clearLastTransfer());
  }, [dispatch]);

  return {
    ...state,
    availableBalance:
      state.balance?.availableBalance ?? state.balance?.commissionWallet ?? 0,
    sheetOpen,
    openTransferSheet,
    closeTransferSheet,
    submitTransfer,
    dismissSuccess,
    refreshAll,
  };
};
