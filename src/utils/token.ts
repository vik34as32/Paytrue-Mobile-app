/**
 * Reusable token helpers over AsyncStorage.
 * Existing `@paytrue/*` keys are preserved for backward compatibility.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/config';
import { storage } from '@/utils/storage';

export type TokenKey =
  | 'accessToken'
  | 'refreshToken'
  | 'loginToken'
  | 'user';

const KEY_MAP: Record<TokenKey, string> = {
  accessToken: STORAGE_KEYS.ACCESS_TOKEN,
  refreshToken: STORAGE_KEYS.REFRESH_TOKEN,
  loginToken: STORAGE_KEYS.LOGIN_TOKEN,
  user: STORAGE_KEYS.USER,
};

export const saveToken = (key: TokenKey, value: string): Promise<void> =>
  AsyncStorage.setItem(KEY_MAP[key], value);

export const getToken = (key: TokenKey): Promise<string | null> =>
  AsyncStorage.getItem(KEY_MAP[key]);

export const removeToken = (key: TokenKey): Promise<void> =>
  AsyncStorage.removeItem(KEY_MAP[key]);

export const clearSession = (): Promise<void> => storage.clearSession();
