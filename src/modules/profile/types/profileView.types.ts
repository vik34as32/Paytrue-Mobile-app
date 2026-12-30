export interface ProfileDocument {
  id: string;
  label: string;
  uri: string;
}

export interface ProfilePersonalInfo {
  profileImage: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  mobile: string;
  alternateMobile: string;
  dateOfBirth: string;
  gender: string;
  userCode: string;
  retailerId: string;
  createdAt: string;
  lastLogin: string;
  lastLoginIp: string;
  emailVerified: string;
  mobileVerified: string;
  address: string;
  state: string;
  district: string;
  city: string;
  pincode: string;
}

export interface ProfileKycSection {
  kycStatus: string;
  miniKycStatus: string;
  biometricStatus: string;
  biometricAction: string;
  aadhaarNumber: string;
  aadhaarMasked: string;
  panNumber: string;
  panMasked: string;
  verificationDate: string;
  documents: ProfileDocument[];
}

export interface ProfileBankSection {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  accountMasked: string;
  ifsc: string;
  branch: string;
  verificationStatus: string;
  passbookUri: string;
  cancelledChequeUri: string;
}

export interface ProfileBusinessSection {
  outletName: string;
  businessName: string;
  businessType: string;
  gstNumber: string;
  address: string;
  state: string;
  district: string;
  city: string;
  village: string;
  pincode: string;
  latitude: string;
  longitude: string;
  instantPayOutletId: string;
  outletStatus: string;
}

export interface ProfileAccountSection {
  accountStatus: string;
  userType: string;
  parentDistributor: string;
  distributorCode: string;
  parentMobile: string;
  parentEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileHeaderInfo {
  profileImage: string;
  fullName: string;
  retailerCode: string;
  userType: string;
  status: string;
  profileCompletion: number;
  kycStatus: string;
  miniKycStatus: string;
  biometricStatus: string;
  email: string;
  mobile: string;
  mobileVerified: boolean;
  emailVerified: boolean;
}

export interface ProfileStatsInfo {
  walletBalance: number;
  lastLogin: string;
  outletId: string;
  aadhaarMasked: string;
}

export interface RetailerProfileView {
  header: ProfileHeaderInfo;
  stats: ProfileStatsInfo;
  personal: ProfilePersonalInfo;
  kyc: ProfileKycSection;
  bank: ProfileBankSection;
  business: ProfileBusinessSection;
  account: ProfileAccountSection;
  raw: Record<string, unknown>;
}

export interface ProfileEditFormValues {
  firstName: string;
  lastName: string;
  alternateMobile: string;
  email: string;
  businessName: string;
  businessAddress: string;
  city: string;
  district: string;
  state: string;
  village: string;
  pincode: string;
  gst: string;
  profileImageUri: string;
  passbookUri: string;
  cancelledChequeUri: string;
  ownerPhotoUri: string;
  pan: string;
  aadhaar: string;
}
