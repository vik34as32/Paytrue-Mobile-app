import { z } from 'zod';

const emptyOr = (regex: RegExp, message: string) =>
  z
    .string()
    .trim()
    .refine(value => value === '' || regex.test(value), { message });

export const profileEditSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, 'Enter first name')
    .max(50, 'First name is too long'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Enter last name')
    .max(50, 'Last name is too long'),
  alternateMobile: emptyOr(/^[6-9]\d{9}$/, 'Enter valid 10-digit mobile'),
  email: z.string().trim().email('Enter a valid email'),
  businessName: z
    .string()
    .trim()
    .min(2, 'Enter business / outlet name')
    .max(120, 'Business name is too long'),
  businessAddress: z
    .string()
    .trim()
    .min(5, 'Enter business address')
    .max(250, 'Address is too long'),
  city: z.string().trim().min(2, 'Enter city'),
  district: z.string().trim().min(2, 'Enter district'),
  state: z.string().trim().min(2, 'Enter state'),
  village: emptyOr(/^.{2,}$/, 'Enter village'),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, 'Enter valid 6-digit pincode'),
  gst: emptyOr(
    /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
    'Enter a valid GST number',
  ),
  profileImageUri: z.string(),
  passbookUri: z.string(),
  cancelledChequeUri: z.string(),
  ownerPhotoUri: z.string(),
  pan: emptyOr(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Enter a valid PAN'),
  aadhaar: emptyOr(/^\d{12}$/, 'Enter a valid 12-digit Aadhaar'),
});

export type ProfileEditSchema = z.infer<typeof profileEditSchema>;
