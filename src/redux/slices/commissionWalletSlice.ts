import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type {
  CommissionHistoryItem,
  CommissionHistoryParams,
  CommissionTransferHistoryItem,
  CommissionWalletBalance,
  TransferCommissionPayload,
  TransferCommissionResult,
} from '@/modules/commissionWallet/types';
import { fetchProfile } from '@/redux/slices/profileSlice';
import { commissionWalletService } from '@/services/commissionWallet.service';
import { getErrorMessage } from '@/utils/error';
import { getWalletBalance } from '@/utils/profile';

const PAGE_SIZE = 20;

interface CommissionWalletState {
  loading: boolean;
  refreshing: boolean;
  transferring: boolean;
  balance: CommissionWalletBalance | null;
  lastTransfer: TransferCommissionResult | null;
  history: CommissionHistoryItem[];
  transferHistory: CommissionTransferHistoryItem[];
  historyPage: number;
  historyHasMore: boolean;
  historyLoading: boolean;
  historyRefreshing: boolean;
  historyLoadingMore: boolean;
  historySearch: string;
  historyFromDate: string;
  historyToDate: string;
  transferHistoryPage: number;
  transferHistoryHasMore: boolean;
  transferHistoryLoading: boolean;
  transferHistoryRefreshing: boolean;
  transferHistoryLoadingMore: boolean;
  transferHistorySearch: string;
  transferHistoryFromDate: string;
  transferHistoryToDate: string;
  error: string | null;
  historyError: string | null;
  transferHistoryError: string | null;
  transferError: string | null;
}

const emptyBalance = (): CommissionWalletBalance => ({
  id: '',
  walletType: 'COMMISSION',
  balance: 0,
  holdAmount: 0,
  availableBalance: 0,
  currency: 'INR',
  status: 'UNKNOWN',
  mainWallet: null,
  commissionWallet: 0,
  totalCommissionEarned: 0,
  totalCommissionTransferred: 0,
  raw: {},
});

const initialState: CommissionWalletState = {
  loading: false,
  refreshing: false,
  transferring: false,
  balance: null,
  lastTransfer: null,
  history: [],
  transferHistory: [],
  historyPage: 1,
  historyHasMore: true,
  historyLoading: false,
  historyRefreshing: false,
  historyLoadingMore: false,
  historySearch: '',
  historyFromDate: '',
  historyToDate: '',
  transferHistoryPage: 1,
  transferHistoryHasMore: true,
  transferHistoryLoading: false,
  transferHistoryRefreshing: false,
  transferHistoryLoadingMore: false,
  transferHistorySearch: '',
  transferHistoryFromDate: '',
  transferHistoryToDate: '',
  error: null,
  historyError: null,
  transferHistoryError: null,
  transferError: null,
};

const readMainFromState = (getState: () => unknown): number | null => {
  const state = getState() as {
    profile: { profile?: unknown };
    commissionWallet: CommissionWalletState;
  };
  const fromBalance = state.commissionWallet.balance?.mainWallet;
  if (typeof fromBalance === 'number' && Number.isFinite(fromBalance)) {
    return fromBalance;
  }
  const fromProfile = getWalletBalance(
    state.profile.profile as Parameters<typeof getWalletBalance>[0],
  );
  return Number.isFinite(fromProfile) ? fromProfile : null;
};

export const fetchBalance = createAsyncThunk(
  'commissionWallet/fetchBalance',
  async (options: { refresh?: boolean } | undefined, { getState, rejectWithValue }) => {
    try {
      const mainWallet = readMainFromState(getState);
      return await commissionWalletService.getBalance(mainWallet);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load commission wallet balance'),
      );
    }
  },
  {
    condition: (options, { getState }) => {
      const state = (getState() as { commissionWallet: CommissionWalletState })
        .commissionWallet;
      if (state.loading || state.refreshing) {
        return false;
      }
      // Soft calls reuse cached commission balance
      if (!options?.refresh && state.balance) {
        return false;
      }
      return true;
    },
  },
);

export const transferCommission = createAsyncThunk(
  'commissionWallet/transfer',
  async (
    payload: TransferCommissionPayload,
    { getState, dispatch, rejectWithValue },
  ) => {
    try {
      const state = (getState() as { commissionWallet: CommissionWalletState })
        .commissionWallet;
      const previousCommission =
        state.balance?.availableBalance ?? state.balance?.commissionWallet ?? 0;

      await commissionWalletService.transfer(payload);

      // Refresh main wallet (profile) + commission balance
      const profileResult = await dispatch(fetchProfile({ force: true }));
      const mainWallet = fetchProfile.fulfilled.match(profileResult)
        ? getWalletBalance(profileResult.payload)
        : readMainFromState(getState);

      const balance = await commissionWalletService.getBalance(mainWallet);

      const result: TransferCommissionResult = {
        amount: payload.amount,
        previousCommissionBalance: previousCommission,
        newCommissionBalance: balance.availableBalance,
        mainWalletBalance:
          typeof balance.mainWallet === 'number'
            ? balance.mainWallet
            : mainWallet ?? 0,
        balance,
        message: 'Commission transferred successfully',
      };
      return result;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to transfer commission'),
      );
    }
  },
);

export const fetchHistory = createAsyncThunk(
  'commissionWallet/fetchHistory',
  async (
    options: { refresh?: boolean; loadMore?: boolean } | undefined,
    { getState, rejectWithValue },
  ) => {
    try {
      const state = (getState() as { commissionWallet: CommissionWalletState })
        .commissionWallet;
      const refresh = options?.refresh === true;
      const loadMore = options?.loadMore === true && !refresh;
      const nextPage = loadMore ? state.historyPage + 1 : 1;
      if (loadMore && !state.historyHasMore) {
        return {
          items: state.history,
          page: state.historyPage,
          hasMore: false,
          replace: false,
          append: false,
        };
      }
      const params: CommissionHistoryParams = {
        page: nextPage,
        limit: PAGE_SIZE,
        search: state.historySearch,
        fromDate: state.historyFromDate || undefined,
        toDate: state.historyToDate || undefined,
      };
      const result = await commissionWalletService.getHistory(params);
      return {
        items: result.items,
        page: result.page,
        hasMore: result.hasMore,
        replace: !loadMore,
        append: loadMore,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load commission history'),
      );
    }
  },
);

export const fetchTransferHistory = createAsyncThunk(
  'commissionWallet/fetchTransferHistory',
  async (
    options: { refresh?: boolean; loadMore?: boolean } | undefined,
    { getState, rejectWithValue },
  ) => {
    try {
      const state = (getState() as { commissionWallet: CommissionWalletState })
        .commissionWallet;
      const refresh = options?.refresh === true;
      const loadMore = options?.loadMore === true && !refresh;
      const nextPage = loadMore ? state.transferHistoryPage + 1 : 1;
      if (loadMore && !state.transferHistoryHasMore) {
        return {
          items: state.transferHistory,
          page: state.transferHistoryPage,
          hasMore: false,
          replace: false,
          append: false,
        };
      }
      const params: CommissionHistoryParams = {
        page: nextPage,
        limit: PAGE_SIZE,
        search: state.transferHistorySearch,
        fromDate: state.transferHistoryFromDate || undefined,
        toDate: state.transferHistoryToDate || undefined,
      };
      const result = await commissionWalletService.getTransferHistory(params);
      return {
        items: result.items,
        page: result.page,
        hasMore: result.hasMore,
        replace: !loadMore,
        append: loadMore,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load transfer history'),
      );
    }
  },
);

const commissionWalletSlice = createSlice({
  name: 'commissionWallet',
  initialState,
  reducers: {
    setHistorySearch(state, action: { payload: string }) {
      state.historySearch = action.payload;
      state.historyPage = 1;
      state.historyHasMore = true;
    },
    setHistoryDateFilter(
      state,
      action: { payload: { fromDate: string; toDate: string } },
    ) {
      state.historyFromDate = action.payload.fromDate;
      state.historyToDate = action.payload.toDate;
      state.historyPage = 1;
      state.historyHasMore = true;
    },
    setTransferHistorySearch(state, action: { payload: string }) {
      state.transferHistorySearch = action.payload;
      state.transferHistoryPage = 1;
      state.transferHistoryHasMore = true;
    },
    setTransferHistoryDateFilter(
      state,
      action: { payload: { fromDate: string; toDate: string } },
    ) {
      state.transferHistoryFromDate = action.payload.fromDate;
      state.transferHistoryToDate = action.payload.toDate;
      state.transferHistoryPage = 1;
      state.transferHistoryHasMore = true;
    },
    clearTransferError(state) {
      state.transferError = null;
    },
    clearLastTransfer(state) {
      state.lastTransfer = null;
    },
    clearCommissionWalletState() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchBalance.pending, (state, action) => {
        state.error = null;
        if (action.meta.arg?.refresh) {
          state.refreshing = true;
        } else if (!state.balance) {
          state.loading = true;
        }
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.balance = action.payload;
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.error =
          (action.payload as string) || 'Unable to load commission wallet balance';
        if (!state.balance) {
          state.balance = emptyBalance();
        }
      })
      .addCase(transferCommission.pending, state => {
        state.transferring = true;
        state.transferError = null;
      })
      .addCase(transferCommission.fulfilled, (state, action) => {
        state.transferring = false;
        state.balance = action.payload.balance;
        state.lastTransfer = action.payload;
      })
      .addCase(transferCommission.rejected, (state, action) => {
        state.transferring = false;
        state.transferError =
          (action.payload as string) || 'Unable to transfer commission';
      })
      .addCase(fetchHistory.pending, (state, action) => {
        state.historyError = null;
        const refresh = action.meta.arg?.refresh === true;
        const loadMore = action.meta.arg?.loadMore === true && !refresh;
        if (loadMore) {
          state.historyLoadingMore = true;
        } else if (refresh) {
          state.historyRefreshing = true;
        } else {
          state.historyLoading = true;
        }
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.historyLoading = false;
        state.historyRefreshing = false;
        state.historyLoadingMore = false;
        state.historyPage = action.payload.page;
        state.historyHasMore = action.payload.hasMore;
        if (action.payload.replace) {
          state.history = action.payload.items;
        } else if (action.payload.append) {
          const existing = new Set(state.history.map(item => item.id));
          state.history = [
            ...state.history,
            ...action.payload.items.filter(item => !existing.has(item.id)),
          ];
        }
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.historyLoading = false;
        state.historyRefreshing = false;
        state.historyLoadingMore = false;
        state.historyError =
          (action.payload as string) || 'Unable to load commission history';
      })
      .addCase(fetchTransferHistory.pending, (state, action) => {
        state.transferHistoryError = null;
        const refresh = action.meta.arg?.refresh === true;
        const loadMore = action.meta.arg?.loadMore === true && !refresh;
        if (loadMore) {
          state.transferHistoryLoadingMore = true;
        } else if (refresh) {
          state.transferHistoryRefreshing = true;
        } else {
          state.transferHistoryLoading = true;
        }
      })
      .addCase(fetchTransferHistory.fulfilled, (state, action) => {
        state.transferHistoryLoading = false;
        state.transferHistoryRefreshing = false;
        state.transferHistoryLoadingMore = false;
        state.transferHistoryPage = action.payload.page;
        state.transferHistoryHasMore = action.payload.hasMore;
        if (action.payload.replace) {
          state.transferHistory = action.payload.items;
        } else if (action.payload.append) {
          const existing = new Set(state.transferHistory.map(item => item.id));
          state.transferHistory = [
            ...state.transferHistory,
            ...action.payload.items.filter(item => !existing.has(item.id)),
          ];
        }
      })
      .addCase(fetchTransferHistory.rejected, (state, action) => {
        state.transferHistoryLoading = false;
        state.transferHistoryRefreshing = false;
        state.transferHistoryLoadingMore = false;
        state.transferHistoryError =
          (action.payload as string) || 'Unable to load transfer history';
      });
  },
});

export const {
  setHistorySearch,
  setHistoryDateFilter,
  setTransferHistorySearch,
  setTransferHistoryDateFilter,
  clearTransferError,
  clearLastTransfer,
  clearCommissionWalletState,
} = commissionWalletSlice.actions;

export default commissionWalletSlice.reducer;
