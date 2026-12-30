/**
 * Back-compat shims — prefer importing from `@/services/serviceManager`.
 */
export {
  ServiceManager,
  ServiceNotFoundError,
  ServiceCatalogEmptyError,
  setServiceMasterCache,
  getCachedServices,
  getCachedSubServices,
  getServiceByCode,
  withServiceContext,
  resolveDmtTransferChild,
  resolveAepsChild,
} from '@/services/serviceManager';
