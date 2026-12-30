import type { AuthUser } from '@/types/api';
import type { UpdateProfilePayload } from '@/modules/profile/types';
import type { ProfileEditSchema } from '@/modules/profile/validation/profileEdit.validation';
import type { RetailerProfileView } from '@/modules/profile/types/profileView.types';
import { getRetailerUserId } from '@/utils/profile';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const dash = (value?: string | null): string => {
  const text = (value || '').trim();
  if (!text || text === '—') {
    return '';
  }
  return text;
};

const asNumber = (...values: unknown[]): number => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return 0;
};

const pickUserId = (
  user?: AuthUser | null,
  view?: RetailerProfileView | null,
): string => {
  const raw = view?.raw || {};
  const candidates = [
    user?.id,
    raw.id,
    raw.userId,
    raw.user_id,
    getRetailerUserId(user),
  ];
  for (const value of candidates) {
    if (typeof value === 'string' && UUID_RE.test(value.trim())) {
      return value.trim();
    }
  }
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
};

export const buildUpdateUserPayload = (params: {
  values: ProfileEditSchema;
  view: RetailerProfileView;
  user?: AuthUser | null;
  latitude?: string;
  longitude?: string;
}): UpdateProfilePayload => {
  const { values, view, user, latitude, longitude } = params;
  const userId = pickUserId(user, view);
  if (!userId) {
    throw new Error('User id missing. Unable to update profile.');
  }

  return {
    userId,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    mobile: dash(view.personal.mobile),
    userType: dash(view.account.userType) || 'RETAILER',
    address: values.businessAddress.trim(),
    city: values.city.trim(),
    state: values.state.trim(),
    pincode: values.pincode.trim(),
    latitude: asNumber(latitude, view.business.latitude),
    longitude: asNumber(longitude, view.business.longitude),
    kyc: {
      panNumber: values.pan.trim().toUpperCase(),
      aadhaarNumber: values.aadhaar.replace(/\D/g, ''),
    },
    outlet: {
      outletName: values.businessName.trim(),
      businessType: dash(view.business.businessType) || 'INDIVIDUAL',
      gstNumber: values.gst.trim().toUpperCase(),
      address: values.businessAddress.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      pincode: values.pincode.trim(),
      district: values.district.trim(),
      village: values.village.trim(),
    },
    bankAccount: {
      accountHolderName:
        dash(view.bank.accountHolderName) ||
        `${values.firstName} ${values.lastName}`.trim(),
      bankName: dash(view.bank.bankName),
      accountNumber: dash(view.bank.accountNumber),
      ifsc: dash(view.bank.ifsc).toUpperCase(),
      branch: dash(view.bank.branch),
    },
  };
};
