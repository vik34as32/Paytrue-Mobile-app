import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/config';
import type { AuthUser } from '@/types/api';
import type { ServiceMasterCache } from '@/types/serviceMaster';

type StorageLike = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  setMany?: (entries: Record<string, string>) => Promise<void>;
  removeMany?: (keys: string[]) => Promise<void>;
  multiSet?: (pairs: ReadonlyArray<readonly [string, string]>) => Promise<void>;
  multiRemove?: (keys: readonly string[]) => Promise<void>;
};

const store = AsyncStorage as unknown as StorageLike;

const logStorage = (step: string, detail?: unknown) => {
  if (__DEV__) {
    console.log(`[Storage] ${step}`, detail ?? '');
  }
};

/**
 * Persist many keys safely.
 * Prefer sequential setItem — most reliable on Android release / Mi devices.
 * Batch APIs (setMany / multiSet) are optional fallbacks only.
 */
const setManySafe = async (entries: Record<string, string>): Promise<void> => {
  const pairs = Object.entries(entries);
  logStorage('setManySafe start', { keys: pairs.map(([k]) => k) });

  // 1) Sequential setItem (same path as loginToken — proven on device)
  try {
    for (const [key, value] of pairs) {
      if (typeof value !== 'string') {
        throw new Error(`Storage value for ${key} must be a string`);
      }
      await store.setItem(key, value);
    }
    logStorage('setManySafe ok via setItem');
    return;
  } catch (itemError) {
    logStorage('setItem path failed, trying batch', itemError);
  }

  // 2) v3 setMany
  if (typeof store.setMany === 'function') {
    await store.setMany(entries);
    logStorage('setManySafe ok via setMany');
    return;
  }

  // 3) v2 multiSet
  if (typeof store.multiSet === 'function') {
    await store.multiSet(pairs);
    logStorage('setManySafe ok via multiSet');
    return;
  }

  throw new Error('Unable to persist session to local storage');
};

const removeManySafe = async (keys: string[]): Promise<void> => {
  try {
    for (const key of keys) {
      await store.removeItem(key);
    }
    return;
  } catch {
    // fall through
  }

  if (typeof store.removeMany === 'function') {
    await store.removeMany(keys);
    return;
  }
  if (typeof store.multiRemove === 'function') {
    await store.multiRemove(keys);
    return;
  }
};

const safeJson = (value: unknown, label: string): string => {
  try {
    return JSON.stringify(value);
  } catch (error) {
    throw new Error(
      `Unable to serialize ${label}: ${
        error instanceof Error ? error.message : 'invalid JSON'
      }`,
    );
  }
};

export const storage = {
  async getAccessToken(): Promise<string | null> {
    return store.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  async getRefreshToken(): Promise<string | null> {
    return store.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  },

  async getLoginToken(): Promise<string | null> {
    return store.getItem(STORAGE_KEYS.LOGIN_TOKEN);
  },

  async setLoginToken(loginToken: string): Promise<void> {
    logStorage('Saving loginToken');
    await store.setItem(STORAGE_KEYS.LOGIN_TOKEN, loginToken);
  },

  async removeLoginToken(): Promise<void> {
    await store.removeItem(STORAGE_KEYS.LOGIN_TOKEN);
  },

  async getMfaToken(): Promise<string | null> {
    return store.getItem(STORAGE_KEYS.MFA_TOKEN);
  },

  async setMfaToken(mfaToken: string): Promise<void> {
    logStorage('Saving mfaToken');
    await store.setItem(STORAGE_KEYS.MFA_TOKEN, mfaToken);
  },

  async removeMfaToken(): Promise<void> {
    await store.removeItem(STORAGE_KEYS.MFA_TOKEN);
  },

  async setPendingLoginDisplay(
    identifier: string,
    method: 'mobile' | 'email',
  ): Promise<void> {
    await store.setItem(STORAGE_KEYS.PENDING_LOGIN_IDENTIFIER, identifier);
    await store.setItem(STORAGE_KEYS.PENDING_LOGIN_METHOD, method);
  },

  async getPendingLoginDisplay(): Promise<{
    identifier: string | null;
    method: 'mobile' | 'email' | null;
  }> {
    const [identifier, method] = await Promise.all([
      store.getItem(STORAGE_KEYS.PENDING_LOGIN_IDENTIFIER),
      store.getItem(STORAGE_KEYS.PENDING_LOGIN_METHOD),
    ]);
    return {
      identifier,
      method: method === 'email' || method === 'mobile' ? method : null,
    };
  },

  async clearPendingLoginDisplay(): Promise<void> {
    await Promise.all([
      store.removeItem(STORAGE_KEYS.PENDING_LOGIN_IDENTIFIER),
      store.removeItem(STORAGE_KEYS.PENDING_LOGIN_METHOD),
    ]);
  },

  async setRememberMe(rememberMe: boolean): Promise<void> {
    await store.setItem(
      STORAGE_KEYS.REMEMBER_ME,
      rememberMe ? 'true' : 'false',
    );
  },

  async getRememberMe(): Promise<boolean> {
    const value = await store.getItem(STORAGE_KEYS.REMEMBER_ME);
    return value === 'true';
  },

  async getUser(): Promise<AuthUser | null> {
    const raw = await store.getItem(STORAGE_KEYS.USER);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  async getProfile(): Promise<AuthUser | null> {
    const raw = await store.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  async getRole(): Promise<string | null> {
    return store.getItem(STORAGE_KEYS.ROLE);
  },

  async getServiceMaster(): Promise<ServiceMasterCache | null> {
    const raw = await store.getItem(STORAGE_KEYS.SERVICE_MASTER);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as ServiceMasterCache;
    } catch {
      return null;
    }
  },

  async setServiceMaster(cache: ServiceMasterCache): Promise<void> {
    await store.setItem(
      STORAGE_KEYS.SERVICE_MASTER,
      safeJson(cache, 'serviceMaster'),
    );
  },

  async clearServiceMaster(): Promise<void> {
    await store.removeItem(STORAGE_KEYS.SERVICE_MASTER);
  },

  async setSession(params: {
    accessToken: string;
    refreshToken?: string | null;
    user?: AuthUser | null;
    role?: string | null;
    rememberMe: boolean;
  }): Promise<void> {
    if (!params.accessToken || typeof params.accessToken !== 'string') {
      throw new Error('accessToken is required to save session');
    }

    logStorage('Saving Token / session');

    const entries: Record<string, string> = {
      [STORAGE_KEYS.ACCESS_TOKEN]: params.accessToken,
      [STORAGE_KEYS.REMEMBER_ME]: params.rememberMe ? 'true' : 'false',
    };

    if (params.refreshToken && typeof params.refreshToken === 'string') {
      entries[STORAGE_KEYS.REFRESH_TOKEN] = params.refreshToken;
    }
    if (params.user) {
      const userJson = safeJson(params.user, 'user');
      entries[STORAGE_KEYS.USER] = userJson;
      entries[STORAGE_KEYS.PROFILE] = userJson;
    }
    if (params.role && typeof params.role === 'string') {
      entries[STORAGE_KEYS.ROLE] = params.role;
    }

    await setManySafe(entries);
    logStorage('Session saved');
  },

  async setProfile(profile: AuthUser): Promise<void> {
    const role =
      (typeof profile.role === 'string' && profile.role) ||
      (typeof profile.userType === 'string' && profile.userType) ||
      null;
    const profileJson = safeJson(profile, 'profile');
    const entries: Record<string, string> = {
      [STORAGE_KEYS.PROFILE]: profileJson,
      [STORAGE_KEYS.USER]: profileJson,
    };
    if (role) {
      entries[STORAGE_KEYS.ROLE] = role;
    }
    await setManySafe(entries);
  },

  async setTokens(accessToken: string, refreshToken?: string | null): Promise<void> {
    const entries: Record<string, string> = {
      [STORAGE_KEYS.ACCESS_TOKEN]: accessToken,
    };
    if (refreshToken) {
      entries[STORAGE_KEYS.REFRESH_TOKEN] = refreshToken;
    }
    await setManySafe(entries);
  },

  async clearSession(): Promise<void> {
    await removeManySafe([
      STORAGE_KEYS.ACCESS_TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
      STORAGE_KEYS.LOGIN_TOKEN,
      STORAGE_KEYS.MFA_TOKEN,
      STORAGE_KEYS.PENDING_LOGIN_IDENTIFIER,
      STORAGE_KEYS.PENDING_LOGIN_METHOD,
      STORAGE_KEYS.USER,
      STORAGE_KEYS.PROFILE,
      STORAGE_KEYS.ROLE,
      STORAGE_KEYS.REMEMBER_ME,
      STORAGE_KEYS.SERVICE_MASTER,
    ]);
  },
};
