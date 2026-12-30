import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import { getErrorMessage } from '@/utils/error';
import { getGeoPoint, makeExternalRef } from '@/modules/dmt/utils/location';
import { parsePidDataXml } from '@/modules/dmt/utils/pidData';

const MERCHANT = '/api/v1/merchant';

export type JsonMap = Record<string, unknown>;

export type MerchantBioGate =
  | 'approved'
  | 'needs_biometric'
  | 'needs_outlet_register'
  | 'approval_pending'
  | 'unknown';

export interface MerchantBiometricStatus {
  status: string;
  action: string;
  message: string;
  outletId: string;
  bankName: string;
  referenceKey: string;
  referenceKeyType: string;
  pidOptionWadh: string;
  actcode: string;
  isBiometricKycMandatory: boolean;
  isServiceAvailable: boolean;
  isFaceAuthAvailable: boolean;
  gate: MerchantBioGate;
  servicesUnlocked: boolean;
  raw: JsonMap;
}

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

const assertSuccess = (response: { data: ApiResponse<unknown> }) => {
  if (response.data && typeof response.data === 'object' && 'success' in response.data) {
    if (response.data.success === false) {
      throw new Error(response.data.message || 'Request failed');
    }
  }
};

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickString = (source: JsonMap | null, keys: string[], fallback = ''): string => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return fallback;
};

const pickBool = (source: JsonMap | null, keys: string[], fallback = false): boolean => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'boolean') {
      return value;
    }
  }
  return fallback;
};

const normalize = (value: string): string =>
  value.trim().toUpperCase().replace(/[\s]+/g, '_').replace(/-/g, '_');

export const classifyMerchantBioStatus = (
  status: string,
  action: string,
  isMandatory: boolean,
): MerchantBioGate => {
  const s = normalize(status);
  const a = normalize(action);

  if (
    s === 'APPROVED' ||
    s === 'VERIFIED' ||
    s === 'ACTIVE' ||
    s === 'COMPLETED' ||
    s.includes('APPROVED') ||
    s.includes('ALREADY_COMPLETED') ||
    s.includes('COMPLETED') ||
    a === 'NO_ACTION_REQUIRED' ||
    a.includes('NO_ACTION')
  ) {
    return 'approved';
  }

  if (
    [
      'APPROVAL_PENDING',
      'PENDING_APPROVAL',
      'UNDER_REVIEW',
      'IN_REVIEW',
      'SUBMITTED',
      'PROCESSING',
    ].includes(s)
  ) {
    return 'approval_pending';
  }

  if (
    s === 'NOTYETREGISTERED' ||
    s === 'NOT_YET_REGISTERED' ||
    s.includes('NOTYETREGISTERED') ||
    a.includes('OUTLET_REGISTRATION') ||
    a.includes('OUTLETREGISTRATION')
  ) {
    return 'needs_outlet_register';
  }

  if (
    [
      'PENDING',
      'REQUIRED',
      'REJECTED',
      'FAILED',
      'EXPIRED',
      'NOT_STARTED',
      'NOT_VERIFIED',
      'UNVERIFIED',
    ].includes(s) ||
    a.includes('BIOMETRIC') ||
    a.includes('CAPTURE') ||
    a.includes('KYC') ||
    isMandatory
  ) {
    return 'needs_biometric';
  }

  return 'unknown';
};

/**
 * PayTrue merchant/biometric-status shape:
 * data.status = human message
 * data.data.status = "APPROVED" | …
 * Prefer the innermost outlet payload when present.
 */
const mapStatusPayload = (raw: JsonMap, apiMessage = ''): MerchantBiometricStatus => {
  const outer =
    asRecord(raw.data) ||
    asRecord(raw.result) ||
    asRecord(raw.outlet) ||
    raw;
  const inner = asRecord(outer.data) || asRecord(outer.result) || outer;

  const status = pickString(
    inner,
    ['status', 'kycStatus', 'biometricStatus'],
    pickString(outer, ['status', 'kycStatus', 'biometricStatus'], 'UNKNOWN'),
  );
  const action = pickString(inner, ['action'], pickString(outer, ['action'], ''));
  const actcode = pickString(inner, ['actcode', 'actCode', 'act_code'], pickString(outer, ['actcode', 'actCode']));
  const referenceKeyType = pickString(inner, ['referenceKeyType', 'reference_key_type']);
  const isMandatory = pickBool(
    inner,
    ['isBiometricKycMandatory'],
    pickBool(outer, ['isBiometricKycMandatory'], false),
  );
  const outletRegisterNeeded =
    normalize(actcode) === 'NOTYETREGISTERED' ||
    normalize(actcode) === 'NOT_YET_REGISTERED' ||
    normalize(referenceKeyType) === 'OUTLETREGISTRATION' ||
    referenceKeyType === 'OutletRegistration';
  const gate = outletRegisterNeeded
    ? 'needs_outlet_register'
    : classifyMerchantBioStatus(status, action, isMandatory);

  const humanMessage =
    // Outer provider `status` is often a sentence, not a code
    (typeof outer.status === 'string' &&
    normalize(String(outer.status)) !== normalize(status)
      ? String(outer.status).trim()
      : '') ||
    apiMessage ||
    pickString(raw, ['message'], '');

  return {
    status,
    action,
    message: humanMessage,
    outletId: pickString(inner, ['outletId', 'outlet_id']),
    bankName: pickString(inner, ['bankName', 'bank']),
    referenceKey: pickString(inner, ['referenceKey', 'reference_key']),
    referenceKeyType,
    pidOptionWadh: pickString(inner, ['pidOptionWadh', 'wadh', 'pidOptions']),
    actcode,
    isBiometricKycMandatory: isMandatory,
    isServiceAvailable: pickBool(
      inner,
      ['isServiceAvailable'],
      pickBool(outer, ['isServiceAvailable'], gate === 'approved'),
    ),
    isFaceAuthAvailable: pickBool(
      inner,
      ['isFaceAuthAvailable'],
      pickBool(outer, ['isFaceAuthAvailable'], false),
    ),
    gate,
    servicesUnlocked: gate === 'approved',
    raw,
  };
};

export const merchantBiometricService = {
  async getStatus(retailerId: string, spKey: 'WAP' | 'DMI' = 'WAP') {
    try {
      const res = await apiClient.post<ApiResponse<JsonMap>>(
        `${MERCHANT}/biometric-status`,
        { retailerId, spKey },
      );
      assertSuccess(res);
      const raw = unwrap<JsonMap>(res);
      const message =
        typeof res.data === 'object' && res.data && 'message' in res.data
          ? String((res.data as ApiResponse<JsonMap>).message || '')
          : '';
      return mapStatusPayload(raw, message);
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Unable to fetch biometric status'));
    }
  },

  async submitKyc(params: {
    retailerId: string;
    pidDataXml: string;
    referenceKey: string;
    referenceKeyType: string;
    spKey?: 'WAP' | 'DMI';
  }) {
    try {
      const geo = await getGeoPoint();
      const res = await apiClient.post<ApiResponse<JsonMap>>(
        `${MERCHANT}/biometric-kyc`,
        {
          retailerId: params.retailerId,
          biometricData: parsePidDataXml(params.pidDataXml),
          referenceKey: params.referenceKey,
          referenceKeyType: params.referenceKeyType,
          spKey: params.spKey || 'WAP',
          latitude: geo.latitude,
          longitude: geo.longitude,
          externalRef: makeExternalRef('MBIO'),
          captureType: 'FINGER',
        },
      );
      assertSuccess(res);
      return unwrap<JsonMap>(res);
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Biometric KYC submission failed'));
    }
  },

  async registerOutlet(params: {
    retailerId: string;
    referenceKey?: string;
    spKey?: 'WAP' | 'DMI';
  }) {
    try {
      const res = await apiClient.post<ApiResponse<JsonMap>>(
        `${MERCHANT}/outlet-register`,
        {
          retailerId: params.retailerId,
          spKey: params.spKey || 'WAP',
          ...(params.referenceKey ? { referenceKey: params.referenceKey } : {}),
        },
      );
      assertSuccess(res);
      const raw = unwrap<JsonMap>(res);
      const nested = asRecord(raw.data) || asRecord(raw.result) || raw;
      return {
        message: pickString(
          asRecord(res.data),
          ['message'],
          pickString(nested, ['message'], 'Outlet registration OTP sent'),
        ),
        referenceKey: pickString(nested, [
          'referenceKey',
          'reference_key',
        ]),
        referenceKeyType: pickString(nested, [
          'referenceKeyType',
          'reference_key_type',
        ]),
        raw,
      };
    } catch (error) {
      throw new Error(
        getErrorMessage(error, 'Unable to start outlet registration'),
      );
    }
  },

  async verifyOutletRegistration(params: {
    retailerId: string;
    otp: string;
    referenceKey?: string;
    spKey?: 'WAP' | 'DMI';
  }) {
    try {
      const res = await apiClient.post<ApiResponse<JsonMap>>(
        `${MERCHANT}/outlet-register-verify`,
        {
          retailerId: params.retailerId,
          otp: params.otp.trim(),
          spKey: params.spKey || 'WAP',
          ...(params.referenceKey ? { referenceKey: params.referenceKey } : {}),
        },
      );
      assertSuccess(res);
      return this.getStatus(params.retailerId, params.spKey || 'WAP');
    } catch (error) {
      throw new Error(
        getErrorMessage(error, 'Outlet registration OTP verification failed'),
      );
    }
  },
};
