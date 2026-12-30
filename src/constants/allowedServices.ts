import type { ServiceItem } from '@/types/home';
import { filterParentServices } from '@/utils/homeServices';

/**
 * Legacy whitelist — Home + Services use parent-only APP_SERVICES catalog.
 */
export const ALLOWED_SERVICES = [
  'UPI Cash Point',
  'DMT',
  'AEPS',
  'BBPS',
  'DTH Recharge',
  'FASTag',
  'Electricity Bill',
  'Cable TV',
  'Postpaid',
  'Landline',
  'LPG Gas',
  'Piped Gas',
  'Water Bill',
  'Broadband',
  'Credit Card Bill',
  'Loan Repayment',
  'Insurance',
  'Municipal Tax',
  'LIC Payment',
  'Mobile Recharge',
  'Recharge',
  'Bank Account Verification',
] as const;

export type AllowedServiceName = (typeof ALLOWED_SERVICES)[number];

/** Strip child features + placeholder cards. */
export const filterAllowedServices = (services: ServiceItem[]): ServiceItem[] =>
  filterParentServices(services);

export const matchAllowedService = (
  item: Pick<ServiceItem, 'id' | 'name'>,
): AllowedServiceName | null => {
  const name = (item.name || '').trim();
  const found = ALLOWED_SERVICES.find(
    allowed => allowed.toLowerCase() === name.toLowerCase(),
  );
  return found ?? null;
};

export const isAllowedServiceName = (name: string): boolean =>
  ALLOWED_SERVICES.some(
    allowed => allowed.toLowerCase() === name.trim().toLowerCase(),
  );
