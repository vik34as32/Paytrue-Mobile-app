export interface ProfileMenuItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  route:
    | 'ViewProfile'
    | 'VirtualCard'
    | 'EditProfile'
    | 'ChangePassword'
    | 'ChangeMpin'
    | 'CreateMpin'
    | 'BiometricKyc'
    | 'Support'
    | 'RaiseTicket'
    | 'LegalPolicies';
  accent?: string;
  danger?: boolean;
}

export interface VirtualCardData {
  cardNumber: string;
  retailerName: string;
  walletBalance: number;
  expiry: string;
  retailerId: string;
  cardHolderName: string;
  currency: string;
}

export interface ProfileOutletInfo {
  outletName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  district: string;
  biometricStatus: string;
}

export interface ProfileKycInfo {
  status: string;
  aadhaarNumber: string;
  panNumber: string;
  aadhaarStatus: string;
  panStatus: string;
}

export interface SupportTicket {
  id: string;
  title: string;
  issueType: string;
  description: string;
  priority: string;
  status: 'OPEN' | 'PENDING' | 'RESOLVED' | string;
  createdAt: string;
}

export interface CreateTicketPayload {
  issueType: string;
  title: string;
  description: string;
  priority: string;
  attachmentUri?: string;
  attachmentName?: string;
  attachmentType?: string;
}

export interface UpdateProfileBankAccount {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifsc?: string;
  branch?: string;
}

export interface UpdateProfileOutlet {
  outletName: string;
  businessType: string;
  gstNumber: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  district?: string;
  village?: string;
}

export interface UpdateProfilePayload {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  userType: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  kyc: {
    panNumber: string;
    aadhaarNumber: string;
  };
  outlet: UpdateProfileOutlet;
  bankAccount: UpdateProfileBankAccount;
}

export const PROFILE_ISSUE_TYPES = [
  'Transaction Issue',
  'Wallet / Balance',
  'KYC / Biometric',
  'Login / Account',
  'Fund Request',
  'Other',
] as const;

export const PROFILE_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;
