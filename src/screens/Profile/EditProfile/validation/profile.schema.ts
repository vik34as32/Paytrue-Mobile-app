/**
 * Re-export existing Zod schema — do not invent new validation rules.
 */
export {
  profileEditSchema,
  type ProfileEditSchema,
} from '@/modules/profile/validation/profileEdit.validation';

/** Fields validated before leaving each step (subset of full schema). */
export const EDIT_PROFILE_STEP_FIELDS = {
  personal: [
    'firstName',
    'lastName',
    'email',
    'alternateMobile',
    'profileImageUri',
  ],
  outlet: [
    'businessName',
    'businessAddress',
    'city',
    'district',
    'state',
    'village',
    'pincode',
    'gst',
  ],
  kyc: ['pan', 'aadhaar', 'ownerPhotoUri'],
  bank: ['passbookUri', 'cancelledChequeUri'],
  preview: [] as string[],
} as const;

export type EditProfileStepKey = keyof typeof EDIT_PROFILE_STEP_FIELDS;

export const EDIT_PROFILE_STEPS: Array<{
  key: EditProfileStepKey;
  title: string;
  subtitle: string;
  icon: string;
}> = [
  {
    key: 'personal',
    title: 'Personal Details',
    subtitle: 'Name, contact & photo',
    icon: 'account-circle-outline',
  },
  {
    key: 'outlet',
    title: 'Outlet Information',
    subtitle: 'Business address & GST',
    icon: 'storefront-outline',
  },
  {
    key: 'kyc',
    title: 'KYC Documents',
    subtitle: 'PAN, Aadhaar & owner photo',
    icon: 'shield-account-outline',
  },
  {
    key: 'bank',
    title: 'Bank Details',
    subtitle: 'Passbook & cheque proofs',
    icon: 'bank-outline',
  },
  {
    key: 'preview',
    title: 'Preview & Submit',
    subtitle: 'Review and update profile',
    icon: 'check-decagram-outline',
  },
];
