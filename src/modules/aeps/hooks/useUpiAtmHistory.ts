import { useInfiniteQuery } from '@tanstack/react-query';
import { upiAtmQueryKeys } from '@/lib/queryClient';
import { upiAtmService } from '@/modules/aeps/services/upiAtm.service';
import type {
  UpiAtmDateFilter,
  UpiAtmHistoryItem,
  UpiAtmStatusFilter,
} from '@/modules/aeps/types/upiAtm.types';
import {
  isUpiAtmFailed,
  isUpiAtmHistoryVisible,
  isUpiAtmSuccess,
} from '@/modules/aeps/types/upiAtm.types';

interface UseUpiAtmHistoryOptions {
  status: UpiAtmStatusFilter;
  dateFilter: UpiAtmDateFilter;
  search: string;
  enabled?: boolean;
}

const PAGE_LIMIT = 50;

export const useUpiAtmHistory = ({
  status,
  dateFilter,
  search,
  enabled = true,
}: UseUpiAtmHistoryOptions) => {
  const query = useInfiniteQuery({
    queryKey: upiAtmQueryKeys.history({
      status,
      dateFilter,
      search: search.trim(),
    }),
    enabled,
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) =>
      upiAtmService.getHistory({
        page: pageParam,
        limit: PAGE_LIMIT,
        // Never request PENDING from UI; ALL = server default, then client-filter
        status: status === 'ALL' ? 'ALL' : status,
        dateFilter,
        search: search.trim() || undefined,
        signal,
      }),
    getNextPageParam: lastPage =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    retry: 2,
  });

  const items: UpiAtmHistoryItem[] =
    query.data?.pages.flatMap(page => page.items) ?? [];

  // Drop pending / in-progress before any chip or search filter
  const terminalOnly = items.filter(item =>
    isUpiAtmHistoryVisible(item.status),
  );

  const filtered = terminalOnly.filter(item => {
    if (status === 'SUCCESS' && !isUpiAtmSuccess(item.status)) {
      return false;
    }
    if (status === 'FAILED' && !isUpiAtmFailed(item.status)) {
      return false;
    }
    if (!search.trim()) {
      return true;
    }
    const q = search.trim().toLowerCase();
    const hay = [
      item.txnId,
      item.referenceId,
      item.customerMobile,
      item.rrn,
      item.responseMessage,
      item.remarks,
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  return {
    ...query,
    items: filtered,
    /** Count of visible (filtered) rows — pending excluded. */
    totalVisible: filtered.length,
  };
};
