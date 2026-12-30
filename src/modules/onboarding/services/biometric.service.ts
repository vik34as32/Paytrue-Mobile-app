import { isAxiosError } from 'axios';
import { biometricApi, type JsonMap } from '@/modules/onboarding/api/biometricApi';
import type { RetailerBiometricStatus } from '@/modules/onboarding/types';
import {
  fromMerchantBioGate,
  mapRetailerBiometricStatus,
} from '@/modules/onboarding/utils/mapBiometricStatus';
import { merchantBiometricService } from '@/services/merchantBiometric.service';
import { getErrorMessage } from '@/utils/error';
import { getRetailerUserId } from '@/utils/profile';
import { storage } from '@/utils/storage';

const mapHttpError = (error: unknown): string => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    switch (status) {
      case 401:
        return 'Session expired. Please login again.';
      case 403:
        return 'You are not permitted to access biometric status.';
      case 404:
        return 'Biometric status endpoint not found.';
      case 422:
        return 'Unable to validate biometric status. Please try again.';
      case 500:
        return 'Server error while loading biometric status.';
      default:
        break;
    }
  }
  return getErrorMessage(error, 'Unable to load biometric status');
};

const resolveRetailerId = async (): Promise<string> => {
  const [profile, user] = await Promise.all([
    storage.getProfile(),
    storage.getUser(),
  ]);
  return getRetailerUserId(profile) || getRetailerUserId(user);
};

/**
 * Source of truth after login: POST /api/v1/merchant/biometric-status
 * Falls back to retailer/biometric/status if merchant call cannot run.
 */
export const biometricService = {
  async getStatus(): Promise<RetailerBiometricStatus> {
    const retailerId = await resolveRetailerId();

    if (retailerId) {
      try {
        const merchant = await merchantBiometricService.getStatus(retailerId);
        return fromMerchantBioGate(
          merchant.gate,
          merchant.status,
          merchant.message,
        );
      } catch (merchantError) {
        // Fall through to retailer endpoint when merchant fails
        if (__DEV__) {
          console.log('[biometric] merchant-status failed', merchantError);
        }
      }
    }

    try {
      const raw = await biometricApi.getStatus();
      return mapRetailerBiometricStatus(raw as JsonMap);
    } catch (error) {
      throw new Error(mapHttpError(error));
    }
  },
};
