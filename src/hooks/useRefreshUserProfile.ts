import { useCallback } from 'react';
import {
  refreshUserProfile,
  type RefreshUserProfileOptions,
} from '@/services/refreshUserProfile';

/** Hook wrapper around the shared `refreshUserProfile` service. */
export const useRefreshUserProfile = () => {
  return useCallback(
    (options?: RefreshUserProfileOptions) => refreshUserProfile(options),
    [],
  );
};
