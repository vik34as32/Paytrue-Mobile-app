import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { profileQueryKeys } from '@/lib/queryClient';
import { mapRetailerProfileView } from '@/modules/profile/utils/mapProfileView';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchProfile } from '@/redux/slices/profileSlice';

/**
 * Single source: GET /api/v1/auth/profile
 * Powers View Profile + Edit Profile via mapped view model.
 */
export const useRetailerProfile = () => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector(state => state.auth.user);
  const reduxProfile = useAppSelector(state => state.profile.profile);

  const query = useQuery({
    queryKey: profileQueryKeys.me(),
    queryFn: async () => dispatch(fetchProfile({ force: true })).unwrap(),
    staleTime: 30_000,
    retry: 2,
    initialData: reduxProfile ?? authUser ?? undefined,
  });

  const user = query.data ?? reduxProfile ?? authUser ?? null;
  const view = useMemo(() => mapRetailerProfileView(user), [user]);

  const refresh = useCallback(async () => {
    await query.refetch();
  }, [query]);

  return {
    user,
    view,
    isLoading: query.isLoading && !user,
    isFetching: query.isFetching,
    isError: query.isError && !user,
    error:
      query.error instanceof Error
        ? query.error.message
        : query.isError
          ? 'Unable to load profile'
          : null,
    refresh,
  };
};
