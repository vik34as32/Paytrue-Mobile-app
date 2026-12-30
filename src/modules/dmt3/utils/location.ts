export { getGeoPoint, type GeoPoint } from '@/utils/geo';

export const makeExternalRef = (prefix = 'PT'): string =>
  `${prefix}${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

/** Balance Enquiry external ref — e.g. AEPS-BE-20260731153045 */
export const makeAepsBalanceEnquiryRef = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(
    d.getHours(),
  )}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  return `AEPS-BE-${stamp}`;
};
