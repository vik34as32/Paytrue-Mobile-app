export type LoginTab = 'mobile' | 'email';

export type SocialLoginMethod = 'mpin' | 'biometric' | 'google' | 'faceid';

export interface MobileLoginFormValues {
  mobile: string;
  password: string;
  rememberMe: boolean;
  countryCode: string;
}

export interface EmailLoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
  rememberMe: boolean;
  method: LoginTab;
  countryCode?: string;
}

export interface SocialLoginOption {
  id: SocialLoginMethod;
  label: string;
  icon: string;
  iconFamily: 'MaterialCommunityIcons' | 'Ionicons' | 'FontAwesome';
  color: string;
  backgroundColor: string;
}

export interface FooterInfoItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  iconColor: string;
  backgroundColor: string;
}
