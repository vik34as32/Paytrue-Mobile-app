/**
 * @deprecated Prefer `@/constants/appServices` + `buildRetailerServices`.
 * Re-exports keep older imports working — both screens share APP_SERVICES.
 */
import { APP_SERVICES } from '@/constants/appServices';

/** Coming-soon subset only (legacy name). */
export const LOCKED_DASHBOARD_SERVICES = APP_SERVICES.filter(
  item => item.isEnabled === false,
);

export { buildHomeDashboardServices } from '@/utils/homeServices';
export { APP_SERVICES } from '@/constants/appServices';
