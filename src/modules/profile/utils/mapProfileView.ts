import type { AuthUser } from '@/types/api';
import type {
  ProfileDocument,
  ProfileEditFormValues,
  RetailerProfileView,
} from '@/modules/profile/types/profileView.types';
import {
  formatProfileDate,
  maskAadhaar,
  maskAccount,
  maskPan,
  yesNo,
} from '@/modules/profile/utils/mask';
import { getWalletBalance } from '@/utils/profile';

const isTruthy = (value: unknown): boolean => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value === 1;
  }
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    return v === 'true' || v === '1' || v === 'yes' || v === 'verified';
  }
  return false;
};

type JsonMap = Record<string, unknown>;

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return '';
};

const pickBoolLike = (...values: unknown[]): unknown => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }
  return undefined;
};

const firstUrl = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      const v = value.trim();
      if (
        v.startsWith('http') ||
        v.startsWith('file') ||
        v.startsWith('content') ||
        v.startsWith('data:')
      ) {
        return v;
      }
    }
    const nested = asRecord(value);
    if (nested) {
      const nestedUrl = pickString(
        nested.url,
        nested.uri,
        nested.path,
        nested.fileUrl,
        nested.documentUrl,
        nested.image,
      );
      if (nestedUrl) {
        return nestedUrl;
      }
    }
  }
  return '';
};

const pushDoc = (
  docs: ProfileDocument[],
  id: string,
  label: string,
  uri: string,
) => {
  if (!uri) {
    return;
  }
  docs.push({ id, label, uri });
};

const collectDocuments = (
  user: AuthUser,
  kyc: JsonMap | null,
  outlet: JsonMap | null,
  docsRoot: JsonMap | null,
): ProfileDocument[] => {
  const docs: ProfileDocument[] = [];
  const documentsArr = Array.isArray(user.documents)
    ? user.documents
    : Array.isArray(docsRoot?.items)
      ? (docsRoot?.items as unknown[])
      : Array.isArray(kyc?.documents)
        ? (kyc?.documents as unknown[])
        : [];

  documentsArr.forEach((item, index) => {
    const row = asRecord(item);
    if (!row) {
      return;
    }
    const label = pickString(
      row.label,
      row.name,
      row.documentType,
      row.type,
      `Document ${index + 1}`,
    );
    const uri = firstUrl(row);
    pushDoc(docs, pickString(row.id, `doc-${index}`), label, uri);
  });

  pushDoc(
    docs,
    'aadhaar-front',
    'Aadhaar Front',
    firstUrl(
      user.aadhaarFront,
      user.aadhaar_front,
      kyc?.aadhaarFront,
      kyc?.aadhaar_front,
      docsRoot?.aadhaarFront,
      outlet?.aadhaarFront,
    ),
  );
  pushDoc(
    docs,
    'aadhaar-back',
    'Aadhaar Back',
    firstUrl(
      user.aadhaarBack,
      user.aadhaar_back,
      kyc?.aadhaarBack,
      kyc?.aadhaar_back,
      docsRoot?.aadhaarBack,
      outlet?.aadhaarBack,
    ),
  );
  pushDoc(
    docs,
    'pan',
    'PAN Card',
    firstUrl(
      user.panCard,
      user.panImage,
      user.pan_card,
      kyc?.panCard,
      kyc?.panImage,
      docsRoot?.panCard,
      outlet?.panCard,
    ),
  );
  pushDoc(
    docs,
    'owner-photo',
    'Owner Photo',
    firstUrl(
      user.ownerPhoto,
      user.owner_photo,
      kyc?.ownerPhoto,
      docsRoot?.ownerPhoto,
      outlet?.ownerPhoto,
      user.profileImage,
    ),
  );
  pushDoc(
    docs,
    'passbook',
    'Passbook',
    firstUrl(
      user.passbook,
      user.passbookImage,
      kyc?.passbook,
      docsRoot?.passbook,
      outlet?.passbook,
      asRecord(user.bank)?.passbook,
    ),
  );
  pushDoc(
    docs,
    'cancelled-cheque',
    'Cancelled Cheque',
    firstUrl(
      user.cancelledCheque,
      user.cancelled_cheque,
      kyc?.cancelledCheque,
      docsRoot?.cancelledCheque,
      outlet?.cancelledCheque,
      asRecord(user.bank)?.cancelledCheque,
    ),
  );
  pushDoc(
    docs,
    'video-kyc',
    'Video Verification',
    firstUrl(
      user.videoKyc,
      user.videoVerification,
      kyc?.videoKyc,
      docsRoot?.videoKyc,
      outlet?.videoKyc,
    ),
  );

  // Dedupe by uri
  const seen = new Set<string>();
  return docs.filter(doc => {
    if (seen.has(doc.uri)) {
      return false;
    }
    seen.add(doc.uri);
    return true;
  });
};

const calcCompletion = (fields: string[]): number => {
  if (!fields.length) {
    return 0;
  }
  const filled = fields.filter(f => Boolean(f && f !== '—')).length;
  return Math.round((filled / fields.length) * 100);
};

/**
 * Map GET /api/v1/auth/profile payload into View/Edit sections.
 * No wallet / card fields included.
 */
export const mapRetailerProfileView = (
  user?: AuthUser | null,
): RetailerProfileView | null => {
  if (!user) {
    return null;
  }

  const outlet = asRecord(user.outlet) || asRecord(user.shop) || asRecord(user.business);
  const kyc = asRecord(user.kyc) || asRecord(user.kycDetails);
  const bank =
    asRecord(user.bank) ||
    asRecord(user.bankDetails) ||
    asRecord(user.bankAccount) ||
    asRecord(outlet?.bank);
  const parent =
    asRecord(user.parent) ||
    asRecord(user.distributor) ||
    asRecord(user.parentDistributor) ||
    asRecord(user.parentUser);
  const docsRoot =
    asRecord(user.documents) ||
    asRecord(user.kycDocuments) ||
    asRecord(outlet?.documents);

  const firstName = pickString(user.firstName, user.first_name);
  const lastName = pickString(user.lastName, user.last_name);
  const fullName =
    pickString(user.name, user.fullName, [firstName, lastName].filter(Boolean).join(' ')) ||
    'Retailer';
  const profileImage = pickString(
    user.profileImage,
    user.profilePhoto,
    user.profile_photo,
    user.avatarUrl,
    user.avatar,
  );
  const email = pickString(user.email);
  const mobile = pickString(user.mobile, user.phone);
  const alternateMobile = pickString(
    user.alternateMobile,
    user.alternate_mobile,
    user.altMobile,
    user.secondaryMobile,
  );
  const dateOfBirth = pickString(
    user.dateOfBirth,
    user.dob,
    user.birthDate,
    user.date_of_birth,
  );
  const gender = pickString(user.gender, user.sex);
  const userCode = pickString(user.userCode, user.retailerCode, user.code);
  const retailerId = pickString(user.retailerId, user.retailer_id, user.id);
  const userType = pickString(user.userType, user.role, user.user_type, 'RETAILER');
  const status = pickString(
    user.status,
    user.accountStatus,
    user.userStatus,
    'ACTIVE',
  ).toUpperCase();

  const aadhaar = pickString(
    kyc?.aadhaarNumber,
    kyc?.aadhaar,
    user.aadhaarNumber,
    user.aadhaar,
  );
  const pan = pickString(kyc?.panNumber, kyc?.pan, user.panNumber, user.pan);
  const kycStatus = pickString(
    kyc?.status,
    kyc?.kycStatus,
    user.kycStatus,
    user.kyc_status,
    'PENDING',
  ).toUpperCase();
  const miniKyc = pickString(
    kyc?.miniKycStatus,
    kyc?.miniKyc,
    user.miniKycStatus,
    user.mini_kyc_status,
    '—',
  ).toUpperCase();
  const biometricStatus = pickString(
    outlet?.biometricStatus,
    kyc?.biometricStatus,
    user.biometricStatus,
    'UNKNOWN',
  ).toUpperCase();
  const biometricAction = pickString(
    outlet?.biometricAction,
    kyc?.biometricAction,
    user.biometricAction,
    '—',
  );

  const accountNumber = pickString(
    bank?.accountNumber,
    bank?.account_number,
    bank?.accNo,
    user.accountNumber,
  );
  const ifsc = pickString(bank?.ifsc, bank?.ifscCode, bank?.IFSC, user.ifsc);
  const bankName = pickString(bank?.bankName, bank?.name, bank?.bank, user.bankName);
  const accountHolder = pickString(
    bank?.accountHolderName,
    bank?.accountHolder,
    bank?.holderName,
    bank?.name,
    fullName,
  );
  const branch = pickString(bank?.branch, bank?.branchName, user.branch);

  const outletName = pickString(
    outlet?.outletName,
    outlet?.name,
    user.shopName,
  );
  const businessName = pickString(
    outlet?.businessName,
    user.businessName,
    outletName,
  );
  const address = pickString(outlet?.address, outlet?.businessAddress, user.address);
  const city = pickString(outlet?.city, user.city);
  const state = pickString(outlet?.state, user.state);
  const district = pickString(outlet?.district, user.district);
  const village = pickString(outlet?.village, user.village);
  const pincode = pickString(outlet?.pincode, outlet?.pinCode, user.pincode);
  const gst = pickString(outlet?.gstNumber, outlet?.gst, user.gstNumber, user.gst);
  const businessType = pickString(
    outlet?.businessType,
    outlet?.shopType,
    user.businessType,
  );
  const latitude = pickString(outlet?.latitude, outlet?.lat, user.latitude);
  const longitude = pickString(outlet?.longitude, outlet?.lng, user.longitude);
  const instantPayOutletId = pickString(
    outlet?.instantPayOutletId,
    outlet?.ipayOutletId,
    outlet?.outletId,
    outlet?.id,
    user.instantPayOutletId,
    user.outletId,
  );
  const outletStatus = pickString(
    outlet?.status,
    outlet?.outletStatus,
    user.outletStatus,
    status,
  ).toUpperCase();

  const emailVerifiedFlag = isTruthy(
    pickBoolLike(user.emailVerified, user.isEmailVerified, user.email_verified),
  );
  const mobileVerifiedFlag = isTruthy(
    pickBoolLike(
      user.mobileVerified,
      user.isMobileVerified,
      user.mobile_verified,
    ),
  );

  const createdAt = pickString(user.createdAt, user.created_at);
  const updatedAt = pickString(user.updatedAt, user.updated_at);
  const lastLogin = pickString(user.lastLogin, user.last_login, user.lastLoginAt);
  const lastLoginIp = pickString(
    user.lastLoginIp,
    user.last_login_ip,
    user.lastLoginIP,
  );

  const documents = collectDocuments(user, kyc, outlet, docsRoot);
  const passbookUri = firstUrl(
    bank?.passbook,
    user.passbook,
    documents.find(d => d.id === 'passbook')?.uri,
  );
  const chequeUri = firstUrl(
    bank?.cancelledCheque,
    user.cancelledCheque,
    documents.find(d => d.id === 'cancelled-cheque')?.uri,
  );

  const profileCompletion = calcCompletion([
    firstName,
    lastName,
    email,
    mobile,
    profileImage,
    aadhaar,
    pan,
    outletName,
    address,
    city,
    state,
    pincode,
    accountNumber,
    ifsc,
  ]);

  return {
    header: {
      profileImage,
      fullName,
      retailerCode: userCode || retailerId,
      userType,
      status,
      profileCompletion,
      kycStatus,
      miniKycStatus: miniKyc,
      biometricStatus,
      email,
      mobile,
      mobileVerified: mobileVerifiedFlag,
      emailVerified: emailVerifiedFlag,
    },
    stats: {
      walletBalance: getWalletBalance(user),
      lastLogin: formatProfileDate(lastLogin),
      outletId: instantPayOutletId || '—',
      aadhaarMasked: aadhaar ? maskAadhaar(aadhaar) : '—',
    },
    personal: {
      profileImage,
      firstName,
      lastName,
      fullName,
      email,
      mobile,
      alternateMobile: alternateMobile || '—',
      dateOfBirth: dateOfBirth ? formatProfileDate(dateOfBirth) : '—',
      gender: gender || '—',
      userCode: userCode || '—',
      retailerId: retailerId || '—',
      createdAt: formatProfileDate(createdAt),
      lastLogin: formatProfileDate(lastLogin),
      lastLoginIp: lastLoginIp || '—',
      emailVerified: yesNo(emailVerifiedFlag),
      mobileVerified: yesNo(mobileVerifiedFlag),
      address: address || '—',
      state: state || '—',
      district: district || '—',
      city: city || '—',
      pincode: pincode || '—',
    },
    kyc: {
      kycStatus,
      miniKycStatus: miniKyc,
      biometricStatus,
      biometricAction,
      aadhaarNumber: aadhaar,
      aadhaarMasked: aadhaar ? maskAadhaar(aadhaar) : '—',
      panNumber: pan,
      panMasked: pan ? maskPan(pan) : '—',
      verificationDate: formatProfileDate(
        pickString(
          kyc?.verificationDate,
          kyc?.verifiedAt,
          kyc?.updatedAt,
          user.kycVerifiedAt,
        ),
      ),
      documents,
    },
    bank: {
      accountHolderName: accountHolder || '—',
      bankName: bankName || '—',
      accountNumber,
      accountMasked: accountNumber ? maskAccount(accountNumber) : '—',
      ifsc: ifsc || '—',
      branch: branch || '—',
      verificationStatus: pickString(
        bank?.verificationStatus,
        bank?.status,
        bank?.bankVerificationStatus,
        user.bankVerificationStatus,
        '—',
      ).toUpperCase(),
      passbookUri,
      cancelledChequeUri: chequeUri,
    },
    business: {
      outletName: outletName || '—',
      businessName: businessName || '—',
      businessType: businessType || '—',
      gstNumber: gst || '—',
      address: address || '—',
      state: state || '—',
      district: district || '—',
      city: city || '—',
      village: village || '—',
      pincode: pincode || '—',
      latitude: latitude || '—',
      longitude: longitude || '—',
      instantPayOutletId: instantPayOutletId || '—',
      outletStatus: outletStatus || '—',
    },
    account: {
      accountStatus: status,
      userType,
      parentDistributor: pickString(
        parent?.name,
        parent?.fullName,
        parent?.distributorName,
        user.parentName,
        '—',
      ),
      distributorCode: pickString(
        parent?.code,
        parent?.userCode,
        parent?.distributorCode,
        user.parentCode,
        user.distributorCode,
        '—',
      ),
      parentMobile: pickString(parent?.mobile, parent?.phone, user.parentMobile, '—'),
      parentEmail: pickString(parent?.email, user.parentEmail, '—'),
      createdAt: formatProfileDate(createdAt),
      updatedAt: formatProfileDate(updatedAt),
    },
    raw: user as JsonMap,
  };
};

export const mapProfileToEditForm = (
  view: RetailerProfileView | null,
): ProfileEditFormValues => {
  if (!view) {
    return {
      firstName: '',
      lastName: '',
      alternateMobile: '',
      email: '',
      businessName: '',
      businessAddress: '',
      city: '',
      district: '',
      state: '',
      village: '',
      pincode: '',
      gst: '',
      profileImageUri: '',
      passbookUri: '',
      cancelledChequeUri: '',
      ownerPhotoUri: '',
      pan: '',
      aadhaar: '',
    };
  }

  const ownerPhoto =
    view.kyc.documents.find(d => d.id === 'owner-photo')?.uri ||
    view.personal.profileImage;

  return {
    firstName: view.personal.firstName,
    lastName: view.personal.lastName,
    alternateMobile:
      view.personal.alternateMobile === '—'
        ? ''
        : view.personal.alternateMobile,
    email: view.personal.email,
    businessName:
      view.business.businessName !== '—'
        ? view.business.businessName
        : view.business.outletName === '—'
          ? ''
          : view.business.outletName,
    businessAddress:
      view.business.address === '—' ? '' : view.business.address,
    city: view.business.city === '—' ? '' : view.business.city,
    district: view.business.district === '—' ? '' : view.business.district,
    state: view.business.state === '—' ? '' : view.business.state,
    village: view.business.village === '—' ? '' : view.business.village,
    pincode: view.business.pincode === '—' ? '' : view.business.pincode,
    gst: view.business.gstNumber === '—' ? '' : view.business.gstNumber,
    profileImageUri: view.personal.profileImage,
    passbookUri: view.bank.passbookUri,
    cancelledChequeUri: view.bank.cancelledChequeUri,
    ownerPhotoUri: ownerPhoto || '',
    pan: view.kyc.panNumber,
    aadhaar: view.kyc.aadhaarNumber,
  };
};
