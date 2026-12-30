import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import type { ServiceMasterItem } from '@/types/serviceMaster';
import { getErrorMessage } from '@/utils/error';

type JsonMap = Record<string, unknown>;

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

const pickNumber = (source: JsonMap | null, keys: string[], fallback = 0): number => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
  }
  return fallback;
};

const mapNode = (raw: unknown, parentId: string | null = null): ServiceMasterItem | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }

  const id = pickString(row, ['id', 'serviceId', 'uuid']);
  if (!id) {
    return null;
  }

  const nestedParent = pickString(row, ['parentId', 'parent_id'], parentId || '');
  const childrenRaw =
    (Array.isArray(row.children) && row.children) ||
    (Array.isArray(row.subServices) && row.subServices) ||
    (Array.isArray(row.services) && row.services) ||
    [];

  const children = (childrenRaw as unknown[])
    .map(child => mapNode(child, id))
    .filter((item): item is ServiceMasterItem => Boolean(item));

  const isParent =
    pickBool(row, ['isParent', 'is_parent'], children.length > 0) ||
    !nestedParent;

  return {
    id,
    serviceName: pickString(row, ['serviceName', 'name', 'title'], 'Service'),
    serviceCode: pickString(row, ['serviceCode', 'code'], ''),
    parentId: nestedParent || null,
    description: pickString(row, ['description']),
    icon: pickString(row, ['icon']),
    displayOrder: pickNumber(row, ['displayOrder', 'order', 'sortOrder']),
    isParent,
    status: pickString(row, ['status'], 'ACTIVE'),
    children,
  };
};

const extractList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  const root = asRecord(payload);
  if (!root) {
    return [];
  }
  if (Array.isArray(root.services)) {
    return root.services;
  }
  if (Array.isArray(root.items)) {
    return root.items;
  }
  if (Array.isArray(root.data)) {
    return root.data;
  }
  const nested = asRecord(root.data);
  if (nested) {
    if (Array.isArray(nested.services)) {
      return nested.services;
    }
    if (Array.isArray(nested.items)) {
      return nested.items;
    }
    if (Array.isArray(nested.tree)) {
      return nested.tree;
    }
  }
  if (Array.isArray(root.tree)) {
    return root.tree;
  }
  return [];
};

export const flattenServiceMaster = (
  nodes: ServiceMasterItem[],
): { services: ServiceMasterItem[]; subServices: ServiceMasterItem[] } => {
  const services: ServiceMasterItem[] = [];
  const subServices: ServiceMasterItem[] = [];

  const walk = (list: ServiceMasterItem[], parent: ServiceMasterItem | null) => {
    list.forEach(item => {
      if (!item.parentId || item.isParent || item.children.length > 0) {
        services.push(item);
      }
      if (parent || item.parentId) {
        subServices.push({
          ...item,
          parentId: item.parentId || parent?.id || null,
          isParent: false,
        });
      }
      if (item.children.length) {
        walk(item.children, item);
      }
    });
  };

  walk(nodes, null);

  // Prefer unique parents in services
  const parentMap = new Map<string, ServiceMasterItem>();
  services.forEach(item => {
    if (!item.parentId || item.isParent || item.children.length > 0) {
      parentMap.set(item.id, { ...item, isParent: true });
    }
  });

  return {
    services: Array.from(parentMap.values()).sort(
      (a, b) => a.displayOrder - b.displayOrder,
    ),
    subServices: subServices
      .filter(item => item.parentId)
      .sort((a, b) => a.displayOrder - b.displayOrder),
  };
};

export const mapServiceMasterPayload = (
  payload: unknown,
): { services: ServiceMasterItem[]; subServices: ServiceMasterItem[] } => {
  const list = extractList(payload)
    .map(item => mapNode(item))
    .filter((item): item is ServiceMasterItem => Boolean(item));
  return flattenServiceMaster(list);
};

export const serviceMasterApi = {
  async fetchForRetailer() {
    try {
      const res = await apiClient.get<ApiResponse<JsonMap | JsonMap[]>>(
        '/api/v1/retailer/services',
      );
      assertSuccess(res);
      return mapServiceMasterPayload(unwrap(res));
    } catch (retailerError) {
      try {
        // Some gateways only accept the trailing-slash variant
        const res = await apiClient.get<ApiResponse<JsonMap | JsonMap[]>>(
          '/api/v1/retailer/services/',
        );
        assertSuccess(res);
        return mapServiceMasterPayload(unwrap(res));
      } catch {
        // Fallback for environments where retailer catalog is unavailable
        try {
          const res = await apiClient.get<ApiResponse<JsonMap | JsonMap[]>>(
            '/api/v1/admin/services/tree',
            { params: { status: 'ACTIVE' } },
          );
          assertSuccess(res);
          return mapServiceMasterPayload(unwrap(res));
        } catch {
          try {
            const res = await apiClient.get<ApiResponse<JsonMap | JsonMap[]>>(
              '/api/v1/admin/services/active',
            );
            assertSuccess(res);
            return mapServiceMasterPayload(unwrap(res));
          } catch {
            throw new Error(
              getErrorMessage(
                retailerError,
                'Unable to load Service Master catalog',
              ),
            );
          }
        }
      }
    }
  },
};
