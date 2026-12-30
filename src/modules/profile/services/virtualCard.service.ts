import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import type { AuthUser } from '@/types/api';
import type { VirtualCardData } from '@/modules/profile/types';
import { getVirtualCardFromProfile } from '@/modules/profile/utils/profileDetails';
import { getErrorMessage } from '@/utils/error';

type JsonMap = Record<string, unknown>;

const unwrap = <T>(response: { data: ApiResponse<T> | T }): T => {
  const body = response.data as ApiResponse<T> & T;
  if (
    body &&
    typeof body === 'object' &&
    'data' in body &&
    (body as ApiResponse<T>).data !== undefined
  ) {
    return (body as ApiResponse<T>).data as T;
  }
  return body as T;
};

/**
 * Prefer profile wallets[] card fields.
 * Falls back to GET /api/v1/retailer/virtual-card when dedicated API exists.
 */
export const virtualCardService = {
  async getCard(profile?: AuthUser | null): Promise<VirtualCardData> {
    const fromProfile = getVirtualCardFromProfile(profile);
    if (fromProfile?.cardNumber) {
      return fromProfile;
    }

    try {
      const res = await apiClient.get<ApiResponse<JsonMap>>(
        '/api/v1/retailer/virtual-card',
      );
      const data = unwrap(res) as JsonMap;
      return {
        cardNumber: String(data.cardNumber || data.card_number || ''),
        retailerName: String(data.retailerName || data.name || ''),
        walletBalance: Number(data.walletBalance ?? data.balance ?? 0),
        expiry: String(data.expiry || data.expiryDate || '—'),
        retailerId: String(data.retailerId || data.userCode || ''),
        cardHolderName: String(
          data.cardHolderName || data.retailerName || data.name || '',
        ),
        currency: String(data.currency || 'INR'),
      };
    } catch (error) {
      if (fromProfile) {
        return fromProfile;
      }
      throw new Error(
        getErrorMessage(error, 'Unable to load virtual card details'),
      );
    }
  },
};
