import {
  fundRequestApi,
} from '@/modules/fundRequest/api/fundRequest.api';
import type {
  CreateFundRequestPayload,
  FundRequestListParams,
} from '@/modules/fundRequest/types';
import { getErrorMessage } from '@/utils/error';

const wrap = async <T>(fn: () => Promise<T>, fallback: string): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw new Error(getErrorMessage(error, fallback));
  }
};

export const fundRequestService = {
  list(params?: FundRequestListParams) {
    return wrap(
      () => fundRequestApi.list(params),
      'Unable to load fund requests',
    );
  },

  getById(id: string) {
    return wrap(
      () => fundRequestApi.getById(id),
      'Unable to load fund request details',
    );
  },

  create(payload: CreateFundRequestPayload) {
    return wrap(
      () => fundRequestApi.create(payload),
      'Unable to submit fund request',
    );
  },
};
