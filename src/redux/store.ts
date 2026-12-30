import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/redux/slices/authSlice';
import biometricKycReducer from '@/redux/slices/biometricKycSlice';
import commissionWalletReducer from '@/redux/slices/commissionWalletSlice';
import fundRequestReducer from '@/redux/slices/fundRequestSlice';
import profileReducer from '@/redux/slices/profileSlice';
import serviceMasterReducer from '@/redux/slices/serviceMasterSlice';
import walletLedgerReducer from '@/redux/slices/walletLedgerSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    biometricKyc: biometricKycReducer,
    serviceMaster: serviceMasterReducer,
    fundRequest: fundRequestReducer,
    commissionWallet: commissionWalletReducer,
    walletLedger: walletLedgerReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
