import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AepsBank } from '@/modules/aeps/types';
import type { BiometricDeviceType } from '@/modules/aeps/types';

const BANKS_KEY = '@paytrue/aeps_banks_v1';
const DEVICE_KEY = '@paytrue/aeps_last_device_v1';
const GEO_KEY = '@paytrue/aeps_last_geo_v1';
const MERCHANT_REF_KEY = '@paytrue/aeps_merchant_reference_key_v1';
const BE_DRAFT_KEY = '@paytrue/aeps_balance_enquiry_draft_v1';

export interface CachedAepsDevice {
  deviceType: BiometricDeviceType;
  packageName: string;
}

export interface CachedGeo {
  latitude: string;
  longitude: string;
  updatedAt: string;
}

export interface AepsBalanceEnquiryDraft {
  aadhaar: string;
  mobile: string;
  bankId: string;
  bankIin: string;
}

export const aepsLocalCache = {
  async getBanks(): Promise<AepsBank[] | null> {
    try {
      const raw = await AsyncStorage.getItem(BANKS_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as { items?: AepsBank[]; savedAt?: number };
      if (!Array.isArray(parsed.items) || !parsed.items.length) {
        return null;
      }
      // 24h TTL
      if (parsed.savedAt && Date.now() - parsed.savedAt > 24 * 60 * 60 * 1000) {
        return parsed.items;
      }
      return parsed.items;
    } catch {
      return null;
    }
  },

  async setBanks(items: AepsBank[]): Promise<void> {
    await AsyncStorage.setItem(
      BANKS_KEY,
      JSON.stringify({ items, savedAt: Date.now() }),
    );
  },

  async getDevice(): Promise<CachedAepsDevice | null> {
    try {
      const raw = await AsyncStorage.getItem(DEVICE_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as CachedAepsDevice;
    } catch {
      return null;
    }
  },

  async setDevice(device: CachedAepsDevice): Promise<void> {
    await AsyncStorage.setItem(DEVICE_KEY, JSON.stringify(device));
  },

  async getGeo(): Promise<CachedGeo | null> {
    try {
      const raw = await AsyncStorage.getItem(GEO_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as CachedGeo;
      if (
        parsed?.latitude === '28.6139' &&
        parsed?.longitude === '77.2090'
      ) {
        await AsyncStorage.removeItem(GEO_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  async setGeo(geo: CachedGeo): Promise<void> {
    await AsyncStorage.setItem(GEO_KEY, JSON.stringify(geo));
  },

  async getMerchantReferenceKey(): Promise<string | null> {
    try {
      const value = await AsyncStorage.getItem(MERCHANT_REF_KEY);
      return value?.trim() || null;
    } catch {
      return null;
    }
  },

  async setMerchantReferenceKey(referenceKey: string): Promise<void> {
    const value = referenceKey.trim();
    if (!value) {
      await AsyncStorage.removeItem(MERCHANT_REF_KEY);
      return;
    }
    await AsyncStorage.setItem(MERCHANT_REF_KEY, value);
  },

  async clearMerchantReferenceKey(): Promise<void> {
    await AsyncStorage.removeItem(MERCHANT_REF_KEY);
  },

  async getBalanceEnquiryDraft(): Promise<AepsBalanceEnquiryDraft | null> {
    try {
      const raw = await AsyncStorage.getItem(BE_DRAFT_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as AepsBalanceEnquiryDraft;
    } catch {
      return null;
    }
  },

  async setBalanceEnquiryDraft(draft: AepsBalanceEnquiryDraft): Promise<void> {
    const empty = !draft.aadhaar && !draft.mobile && !draft.bankIin;
    if (empty) {
      return;
    }
    await AsyncStorage.setItem(BE_DRAFT_KEY, JSON.stringify(draft));
  },
};
