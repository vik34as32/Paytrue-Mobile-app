/**
 * Profile module public API.
 * Navigation lives under Profile tab (React Navigation stack),
 * not Expo Router folders.
 */
export { ProfileNavigator } from '@/modules/profile/navigation/ProfileNavigator';
export type { ProfileStackParamList } from '@/modules/profile/navigation/types';
export type {
  VirtualCardData,
  SupportTicket,
  UpdateProfilePayload,
} from '@/modules/profile/types';
