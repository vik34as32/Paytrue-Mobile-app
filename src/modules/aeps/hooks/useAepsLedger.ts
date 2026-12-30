import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { aepsQueryKeys } from '@/lib/queryClient';
import { aepsLedgerApi } from '@/modules/aeps/services/aepsLedgerApi';
import type {
  AepsLedgerFilters,
  AepsLedgerItem,
  AepsLedgerSummary,
} from '@/modules/aeps/types/ledger.types';
import { buildLedgerSummary } from '@/modules/aeps/utils/mapAepsLedger';

interface UseAepsLedgerOptions {
  filters: AepsLedgerFilters;
  enabled?: boolean;
}

const matchesStatus = (status: string, filter: AepsLedgerFilters['status']) => {
  if (filter === 'ALL') {
    return true;
  }
  const s = status.toUpperCase();
  if (filter === 'SUCCESS') {
    return s.includes('SUCCESS') || s.includes('COMPLETE') || s === 'PAID';
  }
  if (filter === 'FAILED') {
    return (
      s.includes('FAIL') ||
      s.includes('DECLIN') ||
      s.includes('ERROR') ||
      s.includes('CANCEL')
    );
  }
  if (filter === 'PENDING') {
    return s.includes('PENDING') || s.includes('PROCESS');
  }
  if (filter === 'INITIATED') {
    return s.includes('INITIAT');
  }
  return true;
};

const matchesService = (
  item: AepsLedgerItem,
  filter: AepsLedgerFilters['serviceType'],
) => {
  if (filter === 'ALL') {
    return true;
  }
  return item.serviceKey === filter;
};

/**
 * Infinite AEPS ledger query with client-side safety filters for search/type/status.
 */
export const useAepsLedger = ({
  filters,
  enabled = true,
}: UseAepsLedgerOptions) => {
  const query = useInfiniteQuery({
    queryKey: aepsQueryKeys.ledger({
      referenceId: filters.referenceId.trim(),
      serviceType: filters.serviceType,
      status: filters.status,
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      search: filters.search.trim(),
    }),
    enabled,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => aepsLedgerApi.list(pageParam, filters),
    getNextPageParam: lastPage =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    retry: 1,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
  });

  const pages = query.data?.pages ?? [];
  const rawItems = pages.flatMap(page => page.items);

  const items = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const refQ = filters.referenceId.trim().toLowerCase();

    return rawItems.filter(item => {
      if (!matchesStatus(item.status, filters.status)) {
        return false;
      }
      if (!matchesService(item, filters.serviceType)) {
        return false;
      }
      if (refQ && !item.referenceId.toLowerCase().includes(refQ)) {
        return false;
      }
      if (!q) {
        return true;
      }
      const hay = [
        item.referenceId,
        item.customerName,
        item.customerMobile,
        item.transactionId,
        item.rrn,
        item.bankName,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [filters.referenceId, filters.search, filters.serviceType, filters.status, rawItems]);

  const summary: AepsLedgerSummary = useMemo(() => {
    const apiSummary = pages[0]?.summary;
    if (
      apiSummary &&
      (apiSummary.todayCount > 0 ||
        apiSummary.todayAmount > 0 ||
        apiSummary.successCount > 0 ||
        apiSummary.pendingCount > 0)
    ) {
      return apiSummary;
    }
    return buildLedgerSummary(items);
  }, [items, pages]);

  return {
    ...query,
    items,
    summary,
    total: pages[0]?.total ?? items.length,
  };
};
