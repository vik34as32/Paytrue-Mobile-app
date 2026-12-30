import { apiClient } from '@/api/api';
import type { ApiResponse, AuthUser } from '@/types/api';
import type { UpdateProfilePayload } from '@/modules/profile/types';
import { getErrorMessage } from '@/utils/error';

const toBody = (payload: UpdateProfilePayload) => {
  const { userId: _userId, ...body } = payload;
  return {
    firstName: body.firstName,
    lastName: body.lastName,
    email: body.email,
    mobile: body.mobile,
    userType: body.userType,
    address: body.address,
    city: body.city,
    state: body.state,
    pincode: body.pincode,
    latitude: body.latitude,
    longitude: body.longitude,
    kyc: body.kyc,
    outlet: body.outlet,
    bankAccount: body.bankAccount,
  };
};

/**
 * PUT /api/v1/users/:userId
 */
export const editProfileService = {
  async update(payload: UpdateProfilePayload): Promise<AuthUser> {
    try {
      const userId = encodeURIComponent(payload.userId);
      const res = await apiClient.put<ApiResponse<AuthUser>>(
        `/api/v1/users/${userId}`,
        toBody(payload),
        { timeout: 60000 },
      );
      const body = res.data;
      if (body && typeof body === 'object' && 'success' in body && body.success === false) {
        throw new Error(body.message || 'Unable to update profile');
      }
      if (body && typeof body === 'object' && 'data' in body && body.data) {
        return body.data;
      }
      return body as unknown as AuthUser;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Unable to update profile'));
    }
  },
};
