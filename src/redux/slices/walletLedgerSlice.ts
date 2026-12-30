import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type {
  WalletLedgerEntry,
  WalletLedgerTypeFilter,
} from '@/modules/walletLedger/types';
import { walletLedgerService } from '@/services/walletLedger.service';
import { getErrorMessage } from '@/utils/error';

const PAGE_SIZE = 20;

interface WalletLedgerState {
  items: WalletLedgerEntry[];
  selected: WalletLedgerEntry | null;
  page: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
  typeFilter: WalletLedgerTypeFilter;
  excludePending: boolean;
  excludeCommission: boolean;
  search: string;
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;
}

const initialState: WalletLedgerState = {
  items: [],
  selected: null,
  page: 1,
  total: 0,
  totalPages: 0,
  hasMore: true,
  typeFilter: 'ALL',
  // Full ledger by default so client can see everything
  excludePending: false,
  excludeCommission: false,
  search: '',
  loading: false,
  refreshing: false,
  loadingMore: false,
  error: null,
};

export const fetchWalletLedger = createAsyncThunk(
  'walletLedger/fetch',
  async (
    options: { refresh?: boolean; loadMore?: boolean } | undefined,
    { getState, rejectWithValue },
  ) => {
    try {
      const state = (getState() as { walletLedger: WalletLedgerState }).walletLedger;
      const refresh = options?.refresh === true;
      const loadMore = options?.loadMore === true && !refresh;
      const nextPage = loadMore ? state.page + 1 : 1;

      if (loadMore && !state.hasMore) {
        return {
          items: state.items,
          page: state.page,
          total: state.total,
          totalPages: state.totalPages,
          hasMore: false,
          replace: false,
          append: false,
        };
      }

      const result = await walletLedgerService.list({
        page: nextPage,
        limit: PAGE_SIZE,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        type: state.typeFilter,
        excludePending: state.excludePending,
        excludeCommission: state.excludeCommission,
        search: state.search || undefined,
      });

      return {
        items: result.items,
        page: result.page,
        total: result.total,
        totalPages: result.totalPages,
        hasMore: result.hasMore,
        replace: !loadMore,
        append: loadMore,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load wallet ledger'),
      );
    }
  },
);

const walletLedgerSlice = createSlice({
  name: 'walletLedger',
  initialState,
  reducers: {
    setLedgerTypeFilter(state, action: { payload: WalletLedgerTypeFilter }) {
      state.typeFilter = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    setExcludePending(state, action: { payload: boolean }) {
      state.excludePending = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    setExcludeCommission(state, action: { payload: boolean }) {
      state.excludeCommission = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    setLedgerSearch(state, action: { payload: string }) {
      state.search = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    setSelectedLedger(state, action: { payload: WalletLedgerEntry | null }) {
      state.selected = action.payload;
    },
    clearWalletLedgerState() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchWalletLedger.pending, (state, action) => {
        state.error = null;
        const refresh = action.meta.arg?.refresh === true;
        const loadMore = action.meta.arg?.loadMore === true && !refresh;
        if (loadMore) {
          state.loadingMore = true;
        } else if (refresh) {
          state.refreshing = true;
        } else {
          state.loading = true;
        }
      })
      .addCase(fetchWalletLedger.fulfilled, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.loadingMore = false;
        state.page = action.payload.page;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.hasMore = action.payload.hasMore;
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
      .addCase(fetchWalletLedger.rejected, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.loadingMore = false;
        state.error =
          (action.payload as string) || 'Unable to load wallet ledger';
      });
  },
});

export const {
  setLedgerTypeFilter,
  setExcludePending,
  setExcludeCommission,
  setLedgerSearch,
  setSelectedLedger,
  clearWalletLedgerState,
} = walletLedgerSlice.actions;

export default walletLedgerSlice.reducer;
