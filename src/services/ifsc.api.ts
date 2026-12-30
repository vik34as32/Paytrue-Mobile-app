import axios, { AxiosError } from 'axios';

export interface IfscLookupResult {
  ifsc: string;
  bank: string;
  branch: string;
  city: string;
  state: string;
  centre?: string;
  district?: string;
  address?: string;
  raw: Record<string, unknown>;
}

const ifscClient = axios.create({
  baseURL: 'https://ifsc.razorpay.com',
  timeout: 12000,
  headers: {
    Accept: 'application/json',
  },
});

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const pickString = (
  source: Record<string, unknown> | null,
  keys: string[],
): string => {
  if (!source) {
    return '';
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
};

export const normalizeIfsc = (value: string): string =>
  value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 11);

export const isCompleteIfscFormat = (ifsc: string): boolean =>
  /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);

/**
 * Public Razorpay IFSC lookup — no auth token required.
 * GET https://ifsc.razorpay.com/{IFSC}
 */
export const lookupIfsc = async (ifscCode: string): Promise<IfscLookupResult> => {
  const ifsc = normalizeIfsc(ifscCode);
  if (!isCompleteIfscFormat(ifsc)) {
    throw new Error('Invalid IFSC Code');
  }

  try {
    const response = await ifscClient.get<Record<string, unknown>>(`/${ifsc}`);
    const data = asRecord(response.data);
    if (!data) {
      throw new Error('Invalid IFSC Code');
    }

    const bank = pickString(data, ['BANK', 'bank', 'Bank']);
    const branch = pickString(data, ['BRANCH', 'branch', 'Branch']);
    if (!bank) {
      throw new Error('Invalid IFSC Code');
    }

    return {
      ifsc: pickString(data, ['IFSC', 'ifsc']) || ifsc,
      bank,
      branch,
      city: pickString(data, ['CITY', 'city', 'City']),
      state: pickString(data, ['STATE', 'state', 'State']),
      centre: pickString(data, ['CENTRE', 'centre']) || undefined,
      district: pickString(data, ['DISTRICT', 'district']) || undefined,
      address: pickString(data, ['ADDRESS', 'address']) || undefined,
      raw: data,
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid IFSC Code') {
      throw error;
    }
    const axiosError = error as AxiosError;
    if (
      axiosError.response?.status === 404 ||
      axiosError.response?.status === 400
    ) {
      throw new Error('Invalid IFSC Code');
    }
    if (
      axiosError.code === 'ERR_NETWORK' ||
      axiosError.message?.toLowerCase().includes('network')
    ) {
      throw new Error('Unable to verify IFSC. Check your internet connection.');
    }
    throw new Error('Invalid IFSC Code');
  }
};
