import { apiClient } from '@/api/api';
import { APP_CONFIG } from '@/constants/config';
import type { ApiResponse, AuthUser } from '@/types/api';

export const profileService = {
  getProfile() {
    return apiClient.get<ApiResponse<AuthUser>>(
      `${APP_CONFIG.AUTH_PREFIX}/profile`,
    );
  },
};
