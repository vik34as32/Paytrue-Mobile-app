import { aepsApi } from '@/modules/aeps/api/aeps.api';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { pickAepsLoginSessionKey, pickReferenceKey } from '@/modules/aeps/utils/aepsHelpers';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { mapAepsHealth } from '@/modules/aeps/utils/mapHealth';

const persistMerchantReferenceKey = async (key: string): Promise<string> => {
  const value = key.trim();
  if (!value) {
    return '';
  }
  useAepsStore.getState().setMerchantReferenceKey(value);
  await aepsLocalCache.setMerchantReferenceKey(value);
  return value;
};

/** Daily-login referenceKey used by every AEPS cash / BE / mini-statement call. */
export const persistAepsLoginReferenceKey = async (
  payload: unknown,
  explicit?: string | null,
): Promise<string> => {
  const extracted =
    String(explicit || '').trim() || pickAepsLoginSessionKey(payload);
  if (extracted) {
    return persistMerchantReferenceKey(extracted);
  }
  return (
    useAepsStore.getState().merchantReferenceKey.trim() ||
    (await aepsLocalCache.getMerchantReferenceKey()) ||
    ''
  );
};

export const resolveMerchantReferenceKey = async (options?: {
  refreshHealth?: boolean;
}): Promise<string> => {
  const fromStore = useAepsStore.getState().merchantReferenceKey.trim();
  if (fromStore) {
    await aepsLocalCache.setMerchantReferenceKey(fromStore);
    return fromStore;
  }

  const cached = (await aepsLocalCache.getMerchantReferenceKey()) || '';
  if (cached) {
    useAepsStore.getState().setMerchantReferenceKey(cached);
    return cached;
  }

  if (options?.refreshHealth === false) {
    return '';
  }

  try {
    const health = mapAepsHealth(await aepsApi.health());
    const key =
      health.referenceKey ||
      pickAepsLoginSessionKey(health.raw) ||
      pickReferenceKey(health.raw);
    if (key) {
      return persistMerchantReferenceKey(key);
    }
  } catch {
    // Keep going — caller decides whether to send the retailer back to login.
  }

  return '';
};
