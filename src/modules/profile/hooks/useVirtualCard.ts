import { useCallback, useEffect, useState } from 'react';
import { useAppSelector } from '@/redux/hooks';
import type { VirtualCardData } from '@/modules/profile/types';
import { virtualCardService } from '@/modules/profile/services/virtualCard.service';

export const useVirtualCard = () => {
  const authUser = useAppSelector(state => state.auth.user);
  const profile = useAppSelector(state => state.profile.profile);
  const user = profile ?? authUser;

  const [card, setCard] = useState<VirtualCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await virtualCardService.getCard(user);
      setCard(data);
    } catch (err) {
      setCard(null);
      setError(err instanceof Error ? err.message : 'Unable to load card');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  return { card, loading, error, refresh: load };
};
