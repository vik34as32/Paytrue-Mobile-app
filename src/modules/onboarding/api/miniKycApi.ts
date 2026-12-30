import { profileService } from '@/services/profile.service';
import type { AuthUser } from '@/types/api';

/**
 * Mini KYC status is sourced from the authenticated retailer profile.
 * No separate mock — uses GET /api/v1/auth/profile.
 */
export const miniKycApi = {
  async getStatusFromProfile(): Promise<AuthUser> {
    const response = await profileService.getProfile();
    if (!response.data?.success || !response.data.data) {
      throw new Error(response.data?.message || 'Unable to load Mini KYC status');
    }
    return response.data.data;
  },
};
