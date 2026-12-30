import { useCallback, useEffect, useState } from 'react';
import { useAppSelector } from '@/redux/hooks';
import { useDmt2Store } from '@/modules/dmt2/store/dmt2.store';
import { getWalletBalance } from '@/utils/profile';

export const useDmt2Home = () => {
  const profile = useAppSelector(state => state.profile.profile);
  const authUser = useAppSelector(state => state.auth.user);
  const commissionMain = useAppSelector(
    state => state.commissionWallet.balance?.mainWallet,
  );
  const walletBalance = useDmt2Store(state => state.walletBalance);
  const setWalletBalance = useDmt2Store(state => state.setWalletBalance);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const balance =
        typeof commissionMain === 'number' && commissionMain > 0
          ? commissionMain
          : getWalletBalance(profile ?? authUser);
      setWalletBalance(balance);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load DMT2 home.',
      );
    } finally {
      setLoading(false);
    }
  }, [authUser, commissionMain, profile, setWalletBalance]);

  useEffect(() => {
    load();
  }, [load]);

  return { walletBalance, loading, error, reload: load };
};
