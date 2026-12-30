import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type {
  CompanyBankAccount,
  CreateFundRequestPayload,
  FundRequestItem,
  FundRequestListParams,
  FundRequestSort,
} from '@/modules/fundRequest/types';
import { bankAccountService } from '@/services/bankAccount.service';
import { fundRequestService } from '@/services/fundRequest.service';
import { getErrorMessage } from '@/utils/error';

const PAGE_SIZE = 20;

interface FundRequestState {
  items: FundRequestItem[];
  selected: FundRequestItem | null;
  bankAccounts: CompanyBankAccount[];
  statusFilter: string;
  sort: FundRequestSort;
  search: string;
  page: number;
  hasMore: boolean;
  total: number;
  listLoading: boolean;
  listRefreshing: boolean;
  listLoadingMore: boolean;
  detailLoading: boolean;
  banksLoading: boolean;
  banksRefreshing: boolean;
  submitting: boolean;
  listError: string | null;
  detailError: string | null;
  banksError: string | null;
  submitError: string | null;
}

const initialState: FundRequestState = {
  items: [],
  selected: null,
  bankAccounts: [],
  statusFilter: 'ALL',
  sort: 'newest',
  search: '',
  page: 1,
  hasMore: true,
  total: 0,
  listLoading: false,
  listRefreshing: false,
  listLoadingMore: false,
  detailLoading: false,
  banksLoading: false,
  banksRefreshing: false,
  submitting: false,
  listError: null,
  detailError: null,
  banksError: null,
  submitError: null,
};

const buildParams = (
  state: FundRequestState,
  page: number,
): FundRequestListParams => ({
  page,
  limit: PAGE_SIZE,
  status: state.statusFilter,
  search: state.search,
  sort: state.sort,
});

export const fetchFundRequests = createAsyncThunk(
  'fundRequest/fetchList',
  async (
    options: { refresh?: boolean; loadMore?: boolean } | undefined,
    { getState, rejectWithValue },
  ) => {
    try {
      const state = (getState() as { fundRequest: FundRequestState }).fundRequest;
      const refresh = options?.refresh === true;
      const loadMore = options?.loadMore === true && !refresh;
      const nextPage = loadMore ? state.page + 1 : 1;
      if (loadMore && !state.hasMore) {
        return {
          items: state.items,
          page: state.page,
          hasMore: false,
          total: state.total,
          replace: false,
          append: false,
        };
      }
      const result = await fundRequestService.list(buildParams(state, nextPage));
      return {
        items: result.items,
        page: result.page,
        hasMore: result.hasMore,
        total: result.total,
        replace: !loadMore,
        append: loadMore,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load fund requests'),
      );
    }
  },
);

export const fetchFundRequestDetail = createAsyncThunk(
  'fundRequest/fetchDetail',
  async (id: string, { rejectWithValue }) => {
    try {
      return await fundRequestService.getById(id);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load fund request details'),
      );
    }
  },
);

export const fetchCompanyBankAccounts = createAsyncThunk(
  'fundRequest/fetchBanks',
  async (options: { refresh?: boolean } | undefined, { rejectWithValue }) => {
    try {
      return await bankAccountService.listCompanyAccounts();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load bank accounts'),
      );
    }
  },
);

export const createFundRequest = createAsyncThunk(
  'fundRequest/create',
  async (payload: CreateFundRequestPayload, { rejectWithValue }) => {
    try {
      return await fundRequestService.create(payload);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to submit fund request'),
      );
    }
  },
);

const fundRequestSlice = createSlice({
  name: 'fundRequest',
  initialState,
  reducers: {
    setStatusFilter(state, action: { payload: string }) {
      state.statusFilter = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    setSort(state, action: { payload: FundRequestSort }) {
      state.sort = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    setSearch(state, action: { payload: string }) {
      state.search = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    clearSelected(state) {
      state.selected = null;
      state.detailError = null;
    },
    clearSubmitError(state) {
      state.submitError = null;
    },
    clearFundRequestState() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchFundRequests.pending, (state, action) => {
        const refresh = action.meta.arg?.refresh === true;
        const loadMore = action.meta.arg?.loadMore === true && !refresh;
        state.listError = null;
        if (loadMore) {
          state.listLoadingMore = true;
        } else if (refresh) {
          state.listRefreshing = true;
        } else {
          state.listLoading = true;
        }
      })
      .addCase(fetchFundRequests.fulfilled, (state, action) => {
        state.listLoading = false;
        state.listRefreshing = false;
        state.listLoadingMore = false;
        state.page = action.payload.page;
        state.hasMore = action.payload.hasMore;
        state.total = action.payload.total;
        if (action.payload.replace) {
          state.items = action.payload.items;
        } else if (action.payload.append) {
          const existing = new Set(state.items.map(item => item.id));
          state.items = [
            ...state.items,
            ...action.payload.items.filter(item => !existing.has(item.id)),
          ];
        }
      })
      .addCase(fetchFundRequests.rejected, (state, action) => {
        state.listLoading = false;
        state.listRefreshing = false;
        state.listLoadingMore = false;
        state.listError =
          (action.payload as string) || 'Unable to load fund requests';
      })
      .addCase(fetchFundRequestDetail.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchFundRequestDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selected = action.payload;
        const idx = state.items.findIndex(item => item.id === action.payload.id);
        if (idx >= 0) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(fetchFundRequestDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          (action.payload as string) || 'Unable to load fund request details';
      })
      .addCase(fetchCompanyBankAccounts.pending, (state, action) => {
        state.banksError = null;
        if (action.meta.arg?.refresh) {
          state.banksRefreshing = true;
        } else {
          state.banksLoading = true;
        }
      })
      .addCase(fetchCompanyBankAccounts.fulfilled, (state, action) => {
        state.banksLoading = false;
        state.banksRefreshing = false;
        state.bankAccounts = action.payload;
      })
      .addCase(fetchCompanyBankAccounts.rejected, (state, action) => {
        state.banksLoading = false;
        state.banksRefreshing = false;
        state.banksError =
          (action.payload as string) || 'Unable to load bank accounts';
      })
      .addCase(createFundRequest.pending, state => {
        state.submitting = true;
        state.submitError = null;
      })
      .addCase(createFundRequest.fulfilled, (state, action) => {
        state.submitting = false;
        if (action.payload?.id) {
          state.items = [
            action.payload,
            ...state.items.filter(item => item.id !== action.payload.id),
          ];
          state.total += 1;
        }
      })
      .addCase(createFundRequest.rejected, (state, action) => {
        state.submitting = false;
        state.submitError =
          (action.payload as string) || 'Unable to submit fund request';
      });
  },
});

export const {
  setStatusFilter,
  setSort,
  setSearch,
  clearSelected,
  clearSubmitError,
  clearFundRequestState,
} = fundRequestSlice.actions;

export default fundRequestSlice.reducer;
