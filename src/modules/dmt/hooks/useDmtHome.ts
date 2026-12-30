import { useCallback, useEffect, useState } from 'react';
import { useAppSelector } from '@/redux/hooks';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { getWalletBalance } from '@/utils/profile';

export const useDmtHome = () => {
  const profile = useAppSelector(state => state.profile.profile);
  const authUser = useAppSelector(state => state.auth.user);
  const commissionMain = useAppSelector(
    state => state.commissionWallet.balance?.mainWallet,
  );
  const walletBalance = useDmtStore(state => state.walletBalance);
  const setWalletBalance = useDmtStore(state => state.setWalletBalance);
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
      setError(err instanceof Error ? err.message : 'Failed to load DMT home.');
    } finally {
      setLoading(false);
    }
  }, [authUser, commissionMain, profile, setWalletBalance]);

  useEffect(() => {
    load();
  }, [load]);

  return { walletBalance, loading, error, reload: load };
};
