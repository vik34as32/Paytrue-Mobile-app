import { aepsApi } from '@/modules/aeps/api/aeps.api';
import type {
  AepsLedgerFilters,
  AepsLedgerPage,
} from '@/modules/aeps/types/ledger.types';
import { AEPS_LEDGER_PAGE_LIMIT } from '@/modules/aeps/types/ledger.types';
import {
  buildLedgerSummary,
  mapAepsLedgerDetail,
  mapAepsLedgerPage,
} from '@/modules/aeps/utils/mapAepsLedger';
import { getErrorMessage } from '@/utils/error';

const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw new Error(
      getErrorMessage(error, 'Unable to load AEPS ledger. Please try again.'),
    );
  }
};

const mergeLedgerPages = (
  pages: AepsLedgerPage[],
  page: number,
  limit: number,
): AepsLedgerPage => {
  const seen = new Set<string>();
  const items = pages
    .flatMap(entry => entry.items)
    .filter(item => {
      const key = item.id || item.referenceId;
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const total = pages.reduce((sum, entry) => sum + (entry.total || 0), 0);
  return {
    items,
    page,
    limit,
    total: total || items.length,
    hasMore: pages.some(entry => entry.hasMore),
    summary: buildLedgerSummary(items),
  };
};

const fetchByTransactionType = async (
  transactionType: string,
  page: number,
  limit: number,
): Promise<AepsLedgerPage> => {
  const raw = await aepsApi.listLedger({
    page: String(page),
    limit: String(limit),
    transactionType,
  });
  if (__DEV__) {
    const root = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const nested = root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : {};
    console.log('[AEPS ledger]', transactionType, {
      hasRecords: Array.isArray(root.records) || Array.isArray(nested.records),
      recordCount: Array.isArray(root.records)
        ? root.records.length
        : Array.isArray(nested.records)
          ? nested.records.length
          : 0,
    });
  }
  return mapAepsLedgerPage(raw, page, limit);
};

export const aepsLedgerApi = {
  async list(page: number, filters: AepsLedgerFilters) {
    return wrap(async () => {
      const limit = AEPS_LEDGER_PAGE_LIMIT;
      if (filters.serviceType === 'ALL') {
        const settled = await Promise.allSettled([
          fetchByTransactionType('CASH_WITHDRAWAL', page, limit),
          fetchByTransactionType('CASH_DEPOSIT', page, limit),
        ]);
        const pages = settled
          .filter(
            (entry): entry is PromiseFulfilledResult<AepsLedgerPage> =>
              entry.status === 'fulfilled',
          )
          .map(entry => entry.value);

        const merged = mergeLedgerPages(pages, page, limit);
        if (merged.items.length > 0) {
          return merged;
        }

        const fallback = await aepsApi.listLedger({
          page: String(page),
          limit: String(limit),
        });
        return mapAepsLedgerPage(fallback, page, limit);
      }

      return fetchByTransactionType(filters.serviceType, page, limit);
    });
  },

  async detail(referenceId: string) {
    return wrap(async () => {
      const raw = await aepsApi.getLedgerEntry(referenceId);
      return mapAepsLedgerDetail(raw, referenceId);
    });
  },
};
