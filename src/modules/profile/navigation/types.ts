export type ProfileStackParamList = {
  ProfileHome: undefined;
  ViewProfile: undefined;
  VirtualCard: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  ChangeMpin: undefined;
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
  CreateMpin: undefined;
  BiometricKyc: undefined;
  Support: undefined;
  RaiseTicket: undefined;
  LegalPolicies: undefined;
  PrivacyPolicy: undefined;
  RefundPolicy: undefined;
  TermsConditions: undefined;
};
