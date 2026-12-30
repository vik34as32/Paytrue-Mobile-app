import { useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchServiceMaster } from '@/redux/slices/serviceMasterSlice';
import {
  resolveAepsChild,
  resolveDmtTransferChild,
  ServiceManager,
} from '@/services/serviceManager';
import { ServiceLookup } from '@/types/serviceMaster';

export const useService = () => {
  const dispatch = useAppDispatch();
  const { services, subServices, loading, error, lastUpdated, hydrated } =
    useAppSelector(state => state.serviceMaster);

  const refresh = useCallback(
    (force = true) => dispatch(fetchServiceMaster(force)),
    [dispatch],
  );

  const resolve = useCallback(
    (parentHint: string, childHint?: string) => {
      try {
        return ServiceManager.resolve(parentHint, childHint);
      } catch {
        return null;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [services, subServices, lastUpdated],
  );

  const getServiceId = useCallback(
    (parentHint: string, childHint?: string) =>
      ServiceManager.getServiceId(parentHint, childHint),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [services, subServices, lastUpdated],
  );

  const attach = useCallback(
    <T extends Record<string, unknown>>(
      parentHint: string,
      childHint: string | undefined,
      payload: T,
    ) => ServiceManager.withServiceId(parentHint, childHint, payload),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [services, subServices, lastUpdated],
  );

  const helpers = useMemo(
    () => ({
      resolveDmt: (mode: string) =>
        ServiceManager.resolve(
          ServiceLookup.DMT.parent,
          resolveDmtTransferChild(mode),
        ),
      resolveAeps: (serviceKey: string) =>
        serviceKey === 'upi_atm'
          ? ServiceManager.resolve(ServiceLookup.UPI.parent)
          : ServiceManager.resolve(
              ServiceLookup.AEPS.parent,
              resolveAepsChild(serviceKey),
            ),
      resolveBav: () => {
        try {
          return ServiceManager.resolve(ServiceLookup.BAV.parent);
        } catch {
          return ServiceManager.resolve(
            ServiceLookup.DMT.parent,
            ServiceLookup.DMT.bankVerification,
          );
        }
      },
      resolveUpiAtm: () => ServiceManager.resolve(ServiceLookup.UPI.parent),
      getParentServiceId: (name: string) =>
        ServiceManager.getParentServiceId(name),
      getChildServiceId: (parent: string, child: string) =>
        ServiceManager.getChildServiceId(parent, child),
      getServiceByCode: (code: string) => ServiceManager.getServiceByCode(code),
      refreshServices: () => ServiceManager.refreshServices(true),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [services, subServices, lastUpdated],
  );

  return {
    services,
    subServices,
    loading,
    error,
    lastUpdated,
    hydrated,
    ready: ServiceManager.isReady(),
    refresh,
    resolve,
    attach,
    getServiceId,
    /** Soft resolve parent (+ optional child) — returns null if missing */
    getServiceByParent: resolve,
    ServiceManager,
    ...helpers,
  };
};
