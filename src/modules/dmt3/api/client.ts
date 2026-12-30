import type { ApiError } from '@/modules/dmt3/types';
import { getErrorMessage } from '@/utils/error';

const COMMISSION_UNAVAILABLE =
  'Commission configuration is currently unavailable for this transfer amount. Please contact support.';

export const toApiError = (error: unknown): ApiError => {
  const message = getErrorMessage(
    error,
    'Something went wrong. Please try again.',
  );
  if (/commission configuration not found/i.test(message)) {
    return { message: COMMISSION_UNAVAILABLE };
  }
  return { message };
};
