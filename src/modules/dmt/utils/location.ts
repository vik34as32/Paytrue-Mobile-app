export { getGeoPoint, type GeoPoint } from '@/utils/geo';

export const makeExternalRef = (prefix = 'PT'): string =>
  `${prefix}${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

/** Live AEPS login / txn externalRef — e.g. AEPS-1790478527497-3bm4jcwg */
export const makeAepsLoginRef = (): string =>
  `AEPS-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export const makeAepsBalanceEnquiryRef = (): string => makeAepsLoginRef();
