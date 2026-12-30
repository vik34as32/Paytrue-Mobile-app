import type {
  ResolvedServiceContext,
  ServiceMasterItem,
} from '@/types/serviceMaster';

export class ServiceNotFoundError extends Error {
  readonly parentHint: string;
  readonly childHint?: string;

  constructor(parentHint: string, childHint?: string) {
    const path = childHint
      ? `"${parentHint}" → "${childHint}"`
      : `"${parentHint}"`;
    super(
      `Service ${path} not found in catalog. Refresh services or contact support.`,
    );
    this.name = 'ServiceNotFoundError';
    this.parentHint = parentHint;
    this.childHint = childHint;
  }
}

export class ServiceCatalogEmptyError extends Error {
  constructor() {
    super(
      'Service catalog is empty. Please wait for services to load or re-login.',
    );
    this.name = 'ServiceCatalogEmptyError';
  }
}

const normalize = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');

const compact = (value: string): string => normalize(value).replace(/\s+/g, '');

const scoreMatch = (candidate: ServiceMasterItem, hint: string): number => {
  const target = normalize(hint);
  const targetCompact = compact(hint);
  if (!target) {
    return 0;
  }

  const name = normalize(candidate.serviceName);
  const code = normalize(candidate.serviceCode);
  const nameCompact = compact(candidate.serviceName);
  const codeCompact = compact(candidate.serviceCode);

  if (code === target || name === target) {
    return 100;
  }
  if (codeCompact === targetCompact || nameCompact === targetCompact) {
    return 95;
  }
  if (code.includes(target) || name.includes(target)) {
    return 80;
  }
  if (target.includes(code) && code.length >= 3) {
    return 70;
  }
  if (target.includes(name) && name.length >= 3) {
    return 65;
  }
  const tokens = target.split(' ').filter(Boolean);
  const hits = tokens.filter(
    token => name.includes(token) || code.includes(token),
  ).length;
  if (hits && hits === tokens.length) {
    return 60;
  }
  if (hits >= Math.ceil(tokens.length / 2)) {
    return 40;
  }
  return 0;
};

const bestMatch = (
  list: ServiceMasterItem[],
  hint: string,
  minScore = 40,
): ServiceMasterItem | null => {
  let winner: ServiceMasterItem | null = null;
  let best = 0;
  list.forEach(item => {
    const score = scoreMatch(item, hint);
    if (score > best) {
      best = score;
      winner = item;
    }
  });
  return best >= minScore ? winner : null;
};

interface ServiceRegistry {
  parents: ServiceMasterItem[];
  children: ServiceMasterItem[];
  byId: Map<string, ServiceMasterItem>;
  byCode: Map<string, ServiceMasterItem>;
  byName: Map<string, ServiceMasterItem>;
  childrenByParentId: Map<string, ServiceMasterItem[]>;
  lastUpdated: string | null;
}

const emptyRegistry = (): ServiceRegistry => ({
  parents: [],
  children: [],
  byId: new Map(),
  byCode: new Map(),
  byName: new Map(),
  childrenByParentId: new Map(),
  lastUpdated: null,
});

let registry: ServiceRegistry = emptyRegistry();

const indexItem = (map: Map<string, ServiceMasterItem>, key: string, item: ServiceMasterItem) => {
  const normalized = normalize(key);
  if (!normalized) {
    return;
  }
  if (!map.has(normalized)) {
    map.set(normalized, item);
  }
  const compacted = compact(key);
  if (compacted && !map.has(compacted)) {
    map.set(compacted, item);
  }
};

const buildRegistry = (
  services: ServiceMasterItem[],
  subServices: ServiceMasterItem[],
  lastUpdated: string | null = null,
): ServiceRegistry => {
  const next = emptyRegistry();
  next.parents = [...services];
  next.children = [...subServices];
  next.lastUpdated = lastUpdated;

  const indexAll = (item: ServiceMasterItem) => {
    next.byId.set(item.id, item);
    indexItem(next.byCode, item.serviceCode, item);
    indexItem(next.byName, item.serviceName, item);
  };

  services.forEach(indexAll);
  subServices.forEach(item => {
    indexAll(item);
    const parentKey = item.parentId || '';
    if (!parentKey) {
      return;
    }
    const bucket = next.childrenByParentId.get(parentKey) || [];
    bucket.push(item);
    next.childrenByParentId.set(parentKey, bucket);
  });

  // Also index nested children on parent nodes
  services.forEach(parent => {
    (parent.children || []).forEach(child => {
      indexAll(child);
      const bucket = next.childrenByParentId.get(parent.id) || [];
      if (!bucket.some(existing => existing.id === child.id)) {
        bucket.push(child);
        next.childrenByParentId.set(parent.id, bucket);
      }
    });
  });

  return next;
};

const assertCatalogReady = () => {
  if (!registry.parents.length && !registry.children.length) {
    throw new ServiceCatalogEmptyError();
  }
};

const findParent = (serviceName: string): ServiceMasterItem => {
  assertCatalogReady();
  const key = normalize(serviceName);
  const byName = registry.byName.get(key) || registry.byName.get(compact(serviceName));
  if (byName && (!byName.parentId || byName.isParent || byName.children.length > 0)) {
    return byName;
  }

  const byCode = registry.byCode.get(key) || registry.byCode.get(compact(serviceName));
  if (byCode && (!byCode.parentId || byCode.isParent || byCode.children.length > 0)) {
    return byCode;
  }

  const matched =
    bestMatch(registry.parents, serviceName, 60) ||
    bestMatch(
      registry.children.filter(item => !item.parentId),
      serviceName,
      60,
    );

  if (!matched) {
    throw new ServiceNotFoundError(serviceName);
  }
  return matched;
};

const childrenOf = (parent: ServiceMasterItem): ServiceMasterItem[] => {
  const fromMap =
    registry.childrenByParentId.get(parent.id) ||
    registry.childrenByParentId.get(parent.serviceCode) ||
    [];
  if (fromMap.length) {
    return fromMap;
  }
  if (parent.children?.length) {
    return parent.children;
  }
  return registry.children.filter(
    item =>
      item.parentId === parent.id || item.parentId === parent.serviceCode,
  );
};

const findChild = (
  parent: ServiceMasterItem,
  childServiceName: string,
): ServiceMasterItem => {
  const pool = childrenOf(parent);
  const matched =
    bestMatch(pool, childServiceName, 40) ||
    bestMatch(registry.children, childServiceName, 80);

  if (!matched) {
    throw new ServiceNotFoundError(parent.serviceName || parent.serviceCode, childServiceName);
  }
  return matched;
};

const toContext = (
  parent: ServiceMasterItem,
  child?: ServiceMasterItem | null,
): ResolvedServiceContext => {
  // Transaction APIs expect child.id when a sub-service is used; otherwise parent.id.
  const serviceId = child?.id || parent.id;
  return {
    serviceId,
    parentServiceId: parent.id,
    subServiceId: child?.id || '',
    serviceCode: parent.serviceCode,
    subServiceCode: child?.serviceCode || '',
    serviceName: parent.serviceName,
    subServiceName: child?.serviceName || '',
  };
};

/**
 * Centralized Dynamic Service ID Management.
 * Always resolve serviceId from the retailer services catalog — never hardcode UUIDs.
 */
export const ServiceManager = {
  /** Replace in-memory registry (called after API fetch / AsyncStorage hydrate). */
  setCatalog(
    services: ServiceMasterItem[],
    subServices: ServiceMasterItem[],
    lastUpdated: string | null = null,
  ) {
    registry = buildRegistry(services, subServices, lastUpdated);
  },

  clearCatalog() {
    registry = emptyRegistry();
  },

  isReady(): boolean {
    return registry.parents.length > 0 || registry.children.length > 0;
  },

  getCatalog() {
    return {
      services: registry.parents,
      subServices: registry.children,
      lastUpdated: registry.lastUpdated,
    };
  },

  /** Parent service UUID (e.g. UPI, Bank Account Verification, AEPS). */
  getParentServiceId(serviceName: string): string {
    return findParent(serviceName).id;
  },

  /** Child / sub-service UUID (e.g. Money Transfer (IMPS), Cash Withdrawal). */
  getChildServiceId(parentServiceName: string, childServiceName: string): string {
    const parent = findParent(parentServiceName);
    return findChild(parent, childServiceName).id;
  },

  /**
   * Resolve the serviceId that must be sent on transaction APIs.
   * - With child: returns child.id
   * - Parent only: returns parent.id
   */
  getServiceId(parentServiceName: string, childServiceName?: string): string {
    if (childServiceName) {
      return this.getChildServiceId(parentServiceName, childServiceName);
    }
    return this.getParentServiceId(parentServiceName);
  },

  /** Lookup any catalog node by serviceCode (exact / normalized). */
  getServiceByCode(serviceCode: string): ServiceMasterItem {
    assertCatalogReady();
    const key = normalize(serviceCode);
    const found =
      registry.byCode.get(key) ||
      registry.byCode.get(compact(serviceCode)) ||
      bestMatch([...registry.parents, ...registry.children], serviceCode, 95);

    if (!found) {
      throw new ServiceNotFoundError(serviceCode);
    }
    return found;
  },

  /** Lookup by UUID. */
  getServiceById(id: string): ServiceMasterItem {
    assertCatalogReady();
    const found = registry.byId.get(id);
    if (!found) {
      throw new ServiceNotFoundError(id);
    }
    return found;
  },

  /**
   * Resolve parent + optional child using **only that parent's children**.
   * Does not fall back to another product's IMPS/NEFT child (DMT vs DMT3).
   */
  resolveOwned(
    parentServiceName: string,
    childServiceName?: string,
  ): ResolvedServiceContext {
    const parent = findParent(parentServiceName);
    if (!childServiceName) {
      return toContext(parent);
    }
    const owned = bestMatch(childrenOf(parent), childServiceName, 40);
    if (!owned) {
      return toContext(parent);
    }
    return toContext(parent, owned);
  },

  /** Full resolved context for a parent (+ optional child). */
  resolve(
    parentServiceName: string,
    childServiceName?: string,
  ): ResolvedServiceContext {
    const parent = findParent(parentServiceName);
    if (!childServiceName) {
      return toContext(parent);
    }
    const child = findChild(parent, childServiceName);
    return toContext(parent, child);
  },

  /**
   * Inject the correct `serviceId` into an API payload.
   * Throws if the catalog is empty or the service cannot be resolved.
   */
  withServiceId<T extends Record<string, unknown>>(
    parentServiceName: string,
    childServiceName: string | undefined,
    payload: T,
  ): T & { serviceId: string } {
    const ctx = this.resolve(parentServiceName, childServiceName);
    return {
      ...payload,
      serviceId: ctx.serviceId,
      ...(ctx.subServiceId
        ? {
            subServiceId: ctx.subServiceId,
            serviceCode: ctx.serviceCode || undefined,
            subServiceCode: ctx.subServiceCode || undefined,
          }
        : {
            serviceCode: ctx.serviceCode || undefined,
          }),
    };
  },

  /**
   * Force-refresh retailer services from the backend and persist to AsyncStorage + Redux.
   */
  async refreshServices(force = true): Promise<void> {
    const { store } = await import('@/redux/store');
    const { fetchServiceMaster } = await import(
      '@/redux/slices/serviceMasterSlice'
    );
    const result = await store.dispatch(fetchServiceMaster(force));
    if (fetchServiceMaster.rejected.match(result)) {
      throw new Error(
        (result.payload as string) || 'Unable to refresh service catalog',
      );
    }
  },
};

/** @deprecated Prefer ServiceManager — kept for gradual migration. */
export const setServiceMasterCache = (
  services: ServiceMasterItem[],
  subServices: ServiceMasterItem[],
  lastUpdated: string | null = null,
) => {
  ServiceManager.setCatalog(services, subServices, lastUpdated);
};

export const getCachedServices = () => ServiceManager.getCatalog().services;
export const getCachedSubServices = () => ServiceManager.getCatalog().subServices;

/**
 * Resolve parent (+ optional child) without throwing.
 * Prefer ServiceManager.resolve / getServiceId for new code.
 */
export const getServiceByCode = (
  parentHint: string,
  childHint?: string,
): ResolvedServiceContext | null => {
  try {
    return ServiceManager.resolve(parentHint, childHint);
  } catch {
    return null;
  }
};

/**
 * Attach serviceId for API payloads. Throws when the service cannot be resolved.
 */
export const withServiceContext = <T extends Record<string, unknown>>(
  parentHint: string,
  childHint: string | undefined,
  payload: T,
): T & { serviceId: string } =>
  ServiceManager.withServiceId(parentHint, childHint, payload);

export const resolveDmtTransferChild = (mode: string): string => {
  const upper = mode.trim().toUpperCase();
  if (upper === 'NEFT') {
    return 'Money Transfer (NEFT)';
  }
  if (upper === 'RTGS') {
    return 'Money Transfer (RTGS)';
  }
  return 'Money Transfer (IMPS)';
};

const DMT3_PARENT_HINTS = ['104', 'DMT3', 'dmt 3', 'dmt3'] as const;

const dmt3ModeKey = (mode: string): 'IMPS' | 'NEFT' | 'RTGS' => {
  const upper = mode.trim().toUpperCase();
  if (upper === 'NEFT') {
    return 'NEFT';
  }
  if (upper === 'RTGS') {
    return 'RTGS';
  }
  return 'IMPS';
};

/** Child lookup hints for DMT3 transfer mode (codes first, then names). */
export const resolveDmt3TransferChildHints = (mode: string): string[] => {
  const key = dmt3ModeKey(mode);
  return [
    `DMT3_${key}`,
    `DMT_${key}`,
    key,
    `Money Transfer (${key})`,
    `IMPS under DMT3`.replace('IMPS', key),
  ];
};

const findDmt3Parent = (): ServiceMasterItem => {
  assertCatalogReady();
  for (const hint of DMT3_PARENT_HINTS) {
    try {
      const parent = findParent(hint);
      const code = compact(parent.serviceCode);
      const name = compact(parent.serviceName);
      if (
        code === '104' ||
        code === 'dmt3' ||
        name === 'dmt3' ||
        name.includes('dmt3')
      ) {
        return parent;
      }
    } catch {
      // try next hint
    }
  }
  for (const hint of DMT3_PARENT_HINTS) {
    try {
      return findParent(hint);
    } catch {
      // try next
    }
  }
  throw new ServiceNotFoundError('DMT3 (104)');
};

const findByCodeSafe = (code: string): ServiceMasterItem | null => {
  try {
    return ServiceManager.getServiceByCode(code);
  } catch {
    return null;
  }
};

/**
 * Resolve DMT3 parent from retailer services catalog (code `104` / name `dmt 3`).
 * Payout & commission send this parent serviceId + serviceCode; mode is transferMode only.
 */
export const resolveDmt3ParentService = (): ServiceMasterItem => findDmt3Parent();

/**
 * @deprecated Prefer resolveDmt3ParentService — DMT3 APIs use parent 104 + transferMode.
 * Kept for callers that still expect a ResolvedServiceContext shape.
 */
export const resolveDmt3TransferContext = (
  _mode: string,
): ResolvedServiceContext => toContext(findDmt3Parent());

export const resolveAepsChild = (service: string): string => {
  switch (service) {
    case 'cash_withdrawal':
      return 'Cash Withdrawal';
    case 'balance_enquiry':
      return 'Balance Enquiry';
    case 'mini_statement':
      return 'Mini Statement';
    case 'cash_deposit':
      return 'Cash Deposit';
    case 'aadhaar_pay':
      return 'Aadhaar Pay';
    case 'upi_atm':
      return 'UPI ATM';
    default:
      return service;
  }
};
