import type { ApiError } from '@/modules/dmt2/types';
import { getErrorMessage } from '@/utils/error';

export const toApiError = (error: unknown): ApiError => ({
  message: getErrorMessage(error, 'Something went wrong. Please try again.'),
});
