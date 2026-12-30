import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  merchantBiometricService,
  type MerchantBiometricStatus,
} from '@/services/merchantBiometric.service';
import { getErrorMessage } from '@/utils/error';

interface BiometricKycState {
  status: MerchantBiometricStatus | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
  lastFetchedAt: string | null;
}

const initialState: BiometricKycState = {
  status: null,
  loading: false,
  submitting: false,
  error: null,
  lastFetchedAt: null,
};

export const fetchBiometricStatus = createAsyncThunk(
  'biometricKyc/fetchStatus',
  async (retailerId: string, { rejectWithValue }) => {
    try {
      return await merchantBiometricService.getStatus(retailerId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to fetch biometric status'),
      );
    }
  },
);

export const submitMerchantBiometricKyc = createAsyncThunk(
  'biometricKyc/submit',
  async (
    params: {
      retailerId: string;
      pidDataXml: string;
      referenceKey: string;
      referenceKeyType: string;
    },
    { rejectWithValue },
  ) => {
    try {
      await merchantBiometricService.submitKyc(params);
      return await merchantBiometricService.getStatus(params.retailerId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Biometric KYC submission failed'),
      );
    }
  },
);

export const registerMerchantOutlet = createAsyncThunk(
  'biometricKyc/registerOutlet',
  async (
    params: { retailerId: string; referenceKey?: string },
    { rejectWithValue },
  ) => {
    try {
      return await merchantBiometricService.registerOutlet(params);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to start outlet registration'),
      );
    }
  },
);

export const verifyMerchantOutletOtp = createAsyncThunk(
  'biometricKyc/verifyOutlet',
  async (
    params: { retailerId: string; otp: string; referenceKey?: string },
    { rejectWithValue },
  ) => {
    try {
      return await merchantBiometricService.verifyOutletRegistration(params);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Outlet OTP verification failed'),
      );
    }
  },
);

const biometricKycSlice = createSlice({
  name: 'biometricKyc',
  initialState,
  reducers: {
    clearBiometricError(state) {
      state.error = null;
    },
    clearBiometricStatus(state) {
      state.status = null;
      state.error = null;
      state.lastFetchedAt = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchBiometricStatus.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBiometricStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload;
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(fetchBiometricStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Unable to fetch biometric status';
      })
      .addCase(submitMerchantBiometricKyc.pending, state => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(submitMerchantBiometricKyc.fulfilled, (state, action) => {
        state.submitting = false;
        state.status = action.payload;
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(submitMerchantBiometricKyc.rejected, (state, action) => {
        state.submitting = false;
        state.error = (action.payload as string) || 'Biometric KYC failed';
      })
      .addCase(registerMerchantOutlet.pending, state => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(registerMerchantOutlet.fulfilled, state => {
        state.submitting = false;
      })
      .addCase(registerMerchantOutlet.rejected, (state, action) => {
        state.submitting = false;
        state.error = (action.payload as string) || 'Outlet registration failed';
      })
      .addCase(verifyMerchantOutletOtp.pending, state => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(verifyMerchantOutletOtp.fulfilled, (state, action) => {
        state.submitting = false;
        state.status = action.payload;
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(verifyMerchantOutletOtp.rejected, (state, action) => {
        state.submitting = false;
        state.error =
          (action.payload as string) || 'Outlet OTP verification failed';
      });
  },
});

export const { clearBiometricError, clearBiometricStatus } = biometricKycSlice.actions;
export default biometricKycSlice.reducer;
