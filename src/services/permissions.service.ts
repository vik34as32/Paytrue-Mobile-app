import axios from 'axios';
import { APP_CONFIG } from '@/constants/config';
import { PERMISSION_KEYS } from '@/constants/permissions';
import type { ApiResponse } from '@/types/api';

export interface PermissionCheckResult {
  permission: string;
  allowed: boolean;
}

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const parseCheck = (
  body: unknown,
  permissionKey: string,
): PermissionCheckResult => {
  const root = asRecord(body);
  const nested = asRecord(root?.data);
  const source = nested || root;
  const permission = String(
    source?.permission || permissionKey,
  ).trim();
  return {
    permission,
    allowed: source?.allowed === true,
  };
};

/**
 * GET /api/v1/permissions/check/:permissionKey
 * Failures and missing grants always resolve to allowed=false.
 */
export const checkPermission = async (
  permissionKey: string,
  accessToken?: string,
): Promise<PermissionCheckResult> => {
  const key = String(permissionKey || '').trim();
  if (!key) {
    return { permission: permissionKey, allowed: false };
  }

  try {
    const response = await axios.get<
      ApiResponse<{ permission?: string; allowed?: boolean }>
    >(
      `${APP_CONFIG.API_BASE_URL}/api/v1/permissions/check/${encodeURIComponent(key)}`,
      {
        timeout: APP_CONFIG.REQUEST_TIMEOUT_MS,
        headers: {
          Accept: 'application/json',
          ...(accessToken
            ? { Authorization: `Bearer ${accessToken}` }
            : {}),
        },
      },
    );

    const body = response.data as ApiResponse & Record<string, unknown>;
    if (body && typeof body === 'object' && body.success === false) {
      return { permission: key, allowed: false };
    }
    return parseCheck(body, key);
  } catch {
    return { permission: key, allowed: false };
  }
};

export const checkLoginWithoutOtp = async (
  accessToken?: string,
): Promise<boolean> => {
  const result = await checkPermission(
    PERMISSION_KEYS.LOGIN_WITHOUT_OTP,
    accessToken,
  );
  return result.allowed === true;
};

export const permissionsService = {
  checkPermission,
  checkLoginWithoutOtp,
};
