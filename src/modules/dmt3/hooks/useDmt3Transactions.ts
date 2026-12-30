import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveTxnVisualStatus } from '@/modules/dmt/components/transactionDetail/detailHelpers';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import type { Dmt3TransactionItem } from '@/modules/dmt3/types';

export type Dmt3HistoryStatusFilter = 'ALL' | 'SUCCESS' | 'FAILED' | 'PENDING';
export type Dmt3HistoryPeriod = 'today' | 'all';

const PAGE_SIZE = 20;

const isNetworkError = (error: unknown): boolean => {
  if (!(error instanceof Error)) {
    return false;
  }
  const message = error.message.toLowerCase();
  return (
    message.includes('network') ||
    message.includes('internet') ||
    message.includes('timeout') ||
    message.includes('offline') ||
    message.includes('failed to fetch')
  );
};

const isSameLocalDay = (value?: string): boolean => {
  if (!value) {
    return false;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return false;
  }
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
};

const matchesStatusFilter = (
  item: Dmt3TransactionItem,
  filter: Dmt3HistoryStatusFilter,
): boolean => {
  if (filter === 'ALL') {
    return true;
  }
  const visual = resolveTxnVisualStatus(item.status);
  if (filter === 'SUCCESS') {
    return visual === 'SUCCESS';
  }
  if (filter === 'FAILED') {
    return visual === 'FAILED' || visual === 'REFUNDED' || visual === 'REVERSED';
  }
  return visual === 'PENDING';
};

const matchesSearch = (item: Dmt3TransactionItem, query: string): boolean => {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return [
    item.beneficiaryName,
    item.reference,
    item.transactionId,
    item.bankRef,
    item.orderId,
    item.utr,
    item.senderName,
    item.senderMobile,
  ]
    .filter(Boolean)
    .some(value => value!.toLowerCase().includes(q));
};

export interface UseDmt3TransactionsOptions {
  period?: Dmt3HistoryPeriod;
}

export interface UseDmt3TransactionsResult {
  items: Dmt3TransactionItem[];
  filteredItems: Dmt3TransactionItem[];
  total: number;
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;
  isNetworkError: boolean;
  hasMore: boolean;
  search: string;
  statusFilter: Dmt3HistoryStatusFilter;
  period: Dmt3HistoryPeriod;
  setSearch: (value: string) => void;
  setStatusFilter: (value: Dmt3HistoryStatusFilter) => void;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  retry: () => Promise<void>;
}

export const useDmt3Transactions = (
  options?: UseDmt3TransactionsOptions,
): UseDmt3TransactionsResult => {
  const period = options?.period ?? 'all';
  const [items, setItems] = useState<Dmt3TransactionItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [networkError, setNetworkError] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<Dmt3HistoryStatusFilter>('ALL');
  const requestIdRef = useRef(0);

  const fetchPage = useCallback(async (nextPage: number, replace: boolean) => {
    const requestId = ++requestIdRef.current;
    const result = await dmt3Service.listTransactions({
      page: nextPage,
      limit: PAGE_SIZE,
    });
    if (requestId !== requestIdRef.current) {
      return;
    }
    setItems(prev => {
      if (replace) {
        return result.items;
      }
      const seen = new Set(prev.map(item => item.id));
      const merged = [...prev];
      result.items.forEach(item => {
        if (!seen.has(item.id)) {
          merged.push(item);
        }
      });
      return merged;
    });
    setPage(result.page);
    setHasMore(result.hasMore);
    setTotal(result.total);
    setError(null);
    setNetworkError(false);
  }, []);

  const retry = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNetworkError(false);
    try {
      await fetchPage(1, true);
    } catch (err) {
      setNetworkError(isNetworkError(err));
      setError(
        err instanceof Error ? err.message : 'Unable to load transactions',
      );
    } finally {
      setLoading(false);
    }
  }, [fetchPage]);

  useEffect(() => {
    void retry();
  }, [retry]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    setNetworkError(false);
    try {
      await fetchPage(1, true);
    } catch (err) {
      setNetworkError(isNetworkError(err));
      setError(err instanceof Error ? err.message : 'Unable to refresh');
    } finally {
      setRefreshing(false);
    }
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loading || loadingMore || refreshing) {
      return;
    }
    setLoadingMore(true);
    try {
      await fetchPage(page + 1, false);
    } catch (err) {
      setNetworkError(isNetworkError(err));
      setError(err instanceof Error ? err.message : 'Unable to load more');
    } finally {
      setLoadingMore(false);
    }
  }, [fetchPage, hasMore, loading, loadingMore, page, refreshing]);

  const filteredItems = useMemo(
    () =>
      items.filter(item => {
        if (period === 'today' && !isSameLocalDay(item.createdAt)) {
          return false;
        }
        return (
          matchesStatusFilter(item, statusFilter) &&
          matchesSearch(item, search)
        );
      }),
    [items, period, search, statusFilter],
  );

  return {
    items,
    filteredItems,
    total,
    loading,
    refreshing,
    loadingMore,
    error,
    isNetworkError: networkError,
    hasMore,
    search,
    statusFilter,
    period,
    setSearch,
    setStatusFilter,
    refresh,
    loadMore,
    retry,
  };
};
