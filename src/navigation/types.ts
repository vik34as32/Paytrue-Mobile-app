import type { AepsProvider, AepsServiceType } from '@/modules/aeps/types';
import type { BiometricDeviceType } from '@/modules/aeps/types';

export type AuthStackParamList = {
  Login: undefined;
  ForgotPassword: undefined;
  ForgotMpin:
    | {
        mobile?: string;
        source?: 'auth' | 'app';
      }
    | undefined;
  ForgotMpinOtp: {
    mobile: string;
    source?: 'auth' | 'app';
  };
  ResetMpin: {
    mobile: string;
    resetToken: string;
    source?: 'auth' | 'app';
  };
  /** Forgot-password OTP (existing flow) */
  VerifyOtp: {
    mobile?: string;
    email?: string;
  };
  /** Login OTP for ADMIN / MD / Distributor / Retailer */
  VerifyLoginOtp:
    | {
        identifier?: string;
        method?: 'mobile' | 'email';
      }
    | undefined;
  ResetPassword: {
    mobile?: string;
    email?: string;
    /** Optional prefill when coming from VerifyOtp */
    otp?: string;
  };
};

export type RootStackParamList = {
  MiniKyc: undefined;
  CreateMpin: undefined;
  RegisterBiometric: undefined;
  BiometricPending: undefined;
  ApprovalPending: undefined;
  BiometricStatus: undefined;
  EditProfile: undefined;
  Home: undefined;
  Dmt: undefined;
  Dmt2: undefined;
  Dmt3: undefined;
  Aeps:
    | {
        provider?: AepsProvider;
        initialScreen?: 'SelectDevice' | 'UpiAtmMobile';
        initialService?: AepsServiceType;
      }
    | undefined;
  FundRequest: undefined;
  WalletTransfer: undefined;
  CommissionWallet: undefined;
  ChangePassword: undefined;
  ForgotMpin:
    | {
        mobile?: string;
        source?: 'auth' | 'app';
      }
    | undefined;
  ForgotMpinOtp: {
    mobile: string;
    source?: 'auth' | 'app';
  };
  ResetMpin: {
    mobile: string;
    resetToken: string;
    source?: 'auth' | 'app';
  };
  MerchantBiometric: undefined;
  MerchantBiometricCapture: {
    deviceType: BiometricDeviceType;
    packageName: string;
  };
  MerchantOutletOtp: {
    retailerId: string;
    referenceKey?: string;
  };
  MerchantBiometricResult: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Services: undefined;
  ScanPay: undefined;
  History: undefined;
  Profile: undefined;
};
