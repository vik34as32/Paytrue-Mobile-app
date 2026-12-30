import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { walletTransferQueryKeys } from '@/lib/queryClient';
import { walletTransferApi } from '@/modules/walletTransfer/api/walletTransfer.api';
import type {
  TransferPayload,
  WalletTransferRole,
} from '@/modules/walletTransfer/types';
import { useAppSelector } from '@/redux/hooks';
import { getRole, getWalletBalance } from '@/utils/profile';

const PAGE_SIZE = 20;

const digitsOnly = (value: string): string => value.replace(/\D/g, '');

const lastTenDigits = (value: string): string => {
  const digits = digitsOnly(value);
  return digits.length > 10 ? digits.slice(-10) : digits;
};

export const useWalletTransferRole = (): WalletTransferRole => {
  const user = useAppSelector(state => state.auth.user);
  const storedRole = useAppSelector(state => state.auth.role);
  const raw = String(
    user?.userType || user?.role || storedRole || getRole(user) || 'RETAILER',
  ).toUpperCase();
  if (
    raw === 'DISTRIBUTOR' ||
    raw === 'MASTER_DISTRIBUTOR' ||
    raw === 'RETAILER'
  ) {
    return raw;
  }
  return 'RETAILER';
};

export const useMainWalletBalance = () => {
  const profile = useAppSelector(state => state.profile.profile);
  const authUser = useAppSelector(state => state.auth.user);
  const commissionMain = useAppSelector(
    state => state.commissionWallet.balance?.mainWallet,
  );
  return useMemo(() => {
    if (typeof commissionMain === 'number' && commissionMain > 0) {
      return commissionMain;
    }
    return getWalletBalance(profile ?? authUser);
  }, [authUser, commissionMain, profile]);
};

export const useTransferableUsers = (search: string) => {
  const role = useWalletTransferRole();
  const mobile = lastTenDigits(search);
  const ready = mobile.length === 10;

  const query = useInfiniteQuery({
    queryKey: walletTransferQueryKeys.users(role, mobile),
    queryFn: ({ pageParam }) =>
      walletTransferApi.listUsers({
        role,
        search: mobile,
        page: pageParam,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: lastPage =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    enabled: ready,
    staleTime: 15_000,
  });

  const users = useMemo(() => {
    if (!ready) {
      return [];
    }
    const seen = new Set<string>();
    return (query.data?.pages.flatMap(page => page.items) ?? []).filter(item => {
      if (seen.has(item.id)) {
        return false;
      }
      const status = String(item.status || '').toUpperCase();
      const itemRole = String(item.role || '').toUpperCase();
      const itemMobile = lastTenDigits(item.mobile);
      const active = !status || status === 'ACTIVE';
      const sameRole = !itemRole || itemRole === role;
      if (!active || !sameRole || itemMobile !== mobile) {
        return false;
      }
      seen.add(item.id);
      return true;
    });
  }, [mobile, query.data, ready, role]);

  return { ...query, users, mobile, ready };
};

export const useWalletTransferHistory = (search = '') => {
  const trimmed = search.trim();
  const query = useInfiniteQuery({
    queryKey: walletTransferQueryKeys.history(trimmed),
    queryFn: ({ pageParam }) =>
      walletTransferApi.history({
        search: trimmed || undefined,
        page: pageParam,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: lastPage =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
  });

  const items = useMemo(
    () => query.data?.pages.flatMap(page => page.items) ?? [],
    [query.data],
  );

  return { ...query, items };
};

export const useSendWalletTransfer = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: TransferPayload) =>
      walletTransferApi.transfer(payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: walletTransferQueryKeys.all });
    },
  });
};
