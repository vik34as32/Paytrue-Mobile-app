import { Colors } from '@/constants/colors';
import {
  cloneAppServices,
  HIDDEN_SERVICE_IDS,
  HIDDEN_SERVICE_NAMES,
  PLACEHOLDER_SERVICE_ICONS,
  POPULAR_SERVICE_IDS,
  SERVICES_TAB_PRIORITY_IDS,
} from '@/constants/appServices';
import { cloneServicesTabCatalog } from '@/constants/servicesTabCatalog';
import type { ServiceItem } from '@/types/home';
import type { ServiceMasterItem } from '@/types/serviceMaster';

/** Core live tiles used when Service Master is empty. */
export const API_BACKED_SERVICES: ServiceItem[] = cloneAppServices().filter(
  item =>
    item.id === 'dmt' || item.id === 'aeps-nsdl' || item.id === 'upi-atm',
);

/**
 * Parent services that require biometric / MPIN security gate.
 * Child AEPS actions are gated inside the AEPS module, not here.
 */
export const isBioLockedService = (serviceId: string): boolean =>
  serviceId === 'dmt' ||
  serviceId === 'dmt2' ||
  serviceId === 'dmt3' ||
  serviceId === 'aeps-nsdl' ||
  serviceId === 'aeps-icici' ||
  serviceId === 'upi-atm';

const normalize = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');

const HIDDEN_NAME_SET = new Set(
  HIDDEN_SERVICE_NAMES.map(name => normalize(name)),
);
const HIDDEN_ID_SET = new Set(
  HIDDEN_SERVICE_IDS.map(id => id.trim().toLowerCase()),
);
const PLACEHOLDER_ICON_SET = new Set(
  PLACEHOLDER_SERVICE_ICONS.map(icon => icon.toLowerCase()),
);

const isPlaceholderIcon = (icon?: string): boolean => {
  if (!icon || !icon.trim()) {
    return true;
  }
  return PLACEHOLDER_ICON_SET.has(icon.trim().toLowerCase());
};

const isDummyOrMockId = (id: string): boolean => {
  const value = id.trim().toLowerCase();
  return (
    value.startsWith('master:') ||
    value.startsWith('dummy') ||
    value.startsWith('mock') ||
    value.includes('placeholder') ||
    value.includes('fallback')
  );
};

/** True when this tile is an AEPS/Wallet child or other non-parent feature. */
export const isHiddenChildService = (
  item: Pick<ServiceItem, 'id' | 'name' | 'title'>,
): boolean => {
  const id = (item.id || '').trim().toLowerCase();
  if (HIDDEN_ID_SET.has(id)) {
    return true;
  }
  const label = normalize(item.title || item.name || '');
  if (!label) {
    return false;
  }
  if (HIDDEN_NAME_SET.has(label)) {
    return true;
  }
  // Fuzzy match hidden names inside longer labels
  for (const hidden of HIDDEN_NAME_SET) {
    if (label === hidden || label.includes(hidden)) {
      return true;
    }
  }
  return false;
};

/** Drop child features + placeholder / dummy cards. */
export const filterParentServices = (services: ServiceItem[]): ServiceItem[] => {
  const seen = new Set<string>();
  const result: ServiceItem[] = [];

  for (const item of services) {
    if (!item?.id) {
      continue;
    }
    if (isHiddenChildService(item)) {
      continue;
    }
    if (isDummyOrMockId(item.id)) {
      continue;
    }
    if (isPlaceholderIcon(item.icon)) {
      continue;
    }
    if (seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    result.push(item);
  }

  return result;
};

/**
 * Map Service Master parent names → catalog parent ids only.
 * Child features intentionally return null so they never become cards.
 */
const resolveKnownParentId = (name: string, code: string): string | null => {
  const hay = `${normalize(name)} ${normalize(code)}`;

  // Explicitly ignore child / internal features from API
  if (
    hay.includes('cash withdrawal') ||
    hay.includes('cash deposit') ||
    hay.includes('balance enquir') ||
    hay.includes('mini statement') ||
    hay.includes('aadhaar pay') ||
    hay.includes('aadhaarpay') ||
    hay.includes('fund request') ||
    hay.includes('commission wallet') ||
    hay.includes('transaction status') ||
    hay.includes('xpress dmt')
  ) {
    return null;
  }

  if (hay.includes('wallet transfer') || hay.includes('wallettransfer')) {
    return 'wallet-transfer';
  }
  if ((hay.includes('upi') && hay.includes('atm')) || hay.includes('upiatm')) {
    return 'upi-atm';
  }
  if (hay.includes('upi cash') || hay.includes('cash point')) {
    return 'upi-atm';
  }
  if (hay.includes('bbps')) {
    return 'bbps';
  }
  if (hay.includes('fastag')) {
    return 'fastag-recharge';
  }
  if (hay.includes('recharge') && !hay.includes('dth') && !hay.includes('fastag')) {
    return 'mobile-recharge';
  }
  if (hay.includes('credit card')) {
    return 'credit-card';
  }
  if (hay.includes('loan')) {
    return 'loan';
  }
  if (hay.includes('insurance')) {
    return 'insurance';
  }
  if (hay.includes('utility')) {
    return 'utility';
  }
  if (
    hay.includes('bank account verification') ||
    hay.includes('account verification') ||
    hay.includes('penny drop')
  ) {
    return 'bank-account-verification';
  }
  if (hay.includes('aeps') && hay.includes('icici')) {
    return 'aeps-icici';
  }
  if (hay.includes('aeps')) {
    return 'aeps-nsdl';
  }
  if (
    hay.includes('dmt3') ||
    hay.includes('dmt 3')
  ) {
    return 'dmt3';
  }
  if (
    hay.includes('dmt2') ||
    hay.includes('dmt 2') ||
    hay.includes('express dmt') ||
    hay.includes('xpress dmt')
  ) {
    return 'dmt2';
  }
  if (
    hay.includes('dmt') ||
    hay.includes('money transfer') ||
    hay.includes('imps') ||
    hay.includes('neft') ||
    hay.includes('rtgs')
  ) {
    return 'dmt';
  }
  return null;
};

/**
 * Single source builder for:
 * - Home → Popular Services
 * - Services → All Services
 *
 * Only parent catalog cards are returned. API child services and
 * placeholder (blue grid / apps) cards are never rendered.
 */
export const buildRetailerServices = (
  masterServices: ServiceMasterItem[] = [],
): ServiceItem[] => {
  const catalog = filterParentServices(cloneAppServices());
  const byId = new Map(catalog.map(item => [item.id, item]));

  // Touch known parents from Service Master so catalog stays aligned —
  // never append unknown API rows as new cards (avoids blue-grid placeholders).
  const parents = masterServices
    .filter(item => !item.parentId || item.isParent)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  for (const master of parents) {
    const knownId = resolveKnownParentId(
      master.serviceName,
      master.serviceCode,
    );
    if (!knownId || !byId.has(knownId)) {
      continue;
    }
    // Catalog entry already present — keep curated card, no extras.
  }

  return catalog;
};

const collectServicePool = (
  masterServices: ServiceMasterItem[] = [],
): Map<string, ServiceItem> => {
  const parents = filterParentServices(buildRetailerServices(masterServices));
  const bills = cloneServicesTabCatalog();
  const byId = new Map<string, ServiceItem>();

  for (const item of [...parents, ...bills]) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  return byId;
};

/**
 * Services tab:
 * 1) DMT, UPI ATM, AEPS, Mobile Recharge on top
 * 2) Locked bill / recharge services below
 */
export const buildServicesTabServices = (
  masterServices: ServiceMasterItem[] = [],
): ServiceItem[] => {
  const byId = collectServicePool(masterServices);
  const used = new Set<string>();
  const top: ServiceItem[] = [];

  for (const id of SERVICES_TAB_PRIORITY_IDS) {
    const item = byId.get(id);
    if (!item || used.has(id)) {
      continue;
    }
    top.push(item);
    used.add(id);
  }

  const locked: ServiceItem[] = [];
  for (const item of byId.values()) {
    if (used.has(item.id)) {
      continue;
    }
    locked.push(item);
    used.add(item.id);
  }

  // Keep bill catalog order for locked section when possible
  const billOrder = new Map(
    cloneServicesTabCatalog().map((item, index) => [item.id, index]),
  );
  locked.sort((a, b) => {
    const aIdx = billOrder.get(a.id);
    const bIdx = billOrder.get(b.id);
    if (aIdx != null && bIdx != null) {
      return aIdx - bIdx;
    }
    if (aIdx != null) {
      return -1;
    }
    if (bIdx != null) {
      return 1;
    }
    return (a.title || a.name).localeCompare(b.title || b.name);
  });

  return [...top, ...locked];
};

/** @deprecated use buildServicesTabServices */
export const buildAllServices = buildServicesTabServices;

/**
 * Home → Popular Services — exactly 12 tiles.
 * Always leads with DMT, UPI ATM, AEPS.
 */
export const buildPopularServices = (
  masterServices: ServiceMasterItem[] = [],
): ServiceItem[] => {
  const byId = collectServicePool(masterServices);
  const result: ServiceItem[] = [];
  const used = new Set<string>();

  for (const id of POPULAR_SERVICE_IDS) {
    const item = byId.get(id);
    if (!item || used.has(id)) {
      continue;
    }
    result.push(item);
    used.add(id);
    if (result.length >= 12) {
      break;
    }
  }

  // Fill to 12 if some ids missing from pool
  if (result.length < 12) {
    for (const item of byId.values()) {
      if (used.has(item.id)) {
        continue;
      }
      result.push(item);
      used.add(item.id);
      if (result.length >= 12) {
        break;
      }
    }
  }

  return result.slice(0, 12);
};

/**
 * Home Popular Services — curated 12-tile list.
 * `activeServices` arg ignored (kept for call-site compatibility).
 */
export const buildHomeDashboardServices = (
  _activeServices?: ServiceItem[],
  masterServices: ServiceMasterItem[] = [],
): ServiceItem[] => buildPopularServices(masterServices);

export const serviceAccent = Colors.primary;

export {
  APP_SERVICES,
  cloneAppServices,
  HIDDEN_SERVICE_IDS,
  HIDDEN_SERVICE_NAMES,
  PLACEHOLDER_SERVICE_ICONS,
} from '@/constants/appServices';
