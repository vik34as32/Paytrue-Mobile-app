import { useCallback, useEffect, useState } from 'react';
import { useAppSelector } from '@/redux/hooks';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import { getWalletBalance } from '@/utils/profile';

export const useDmt3Home = () => {
  const profile = useAppSelector(state => state.profile.profile);
  const authUser = useAppSelector(state => state.auth.user);
  const commissionMain = useAppSelector(
    state => state.commissionWallet.balance?.mainWallet,
  );
  const walletBalance = useDmt3Store(state => state.walletBalance);
  const setWalletBalance = useDmt3Store(state => state.setWalletBalance);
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
        err instanceof Error ? err.message : 'Failed to load dmt3 home.',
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
