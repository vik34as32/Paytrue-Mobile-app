import { BIOMETRIC_DEVICES } from '@/modules/aeps/constants/aepsData';
import {
  DEFAULT_PID_OPTIONS,
  rdService,
  type RdCaptureResult,
  type RdDeviceInfoResult,
} from '@/modules/aeps/native/RdService';
import type { BiometricDeviceType } from '@/modules/aeps/types';

export interface DeviceConnectivityStatus {
  deviceType: BiometricDeviceType;
  installed: boolean;
  packageName: string | null;
  ready: boolean;
  message: string;
  info?: RdDeviceInfoResult;
}

const getCandidates = (deviceType: BiometricDeviceType): string[] => {
  const device = BIOMETRIC_DEVICES.find(item => item.id === deviceType);
  return device?.packages ?? [];
};

export const biometricService = {
  async resolvePackage(deviceType: BiometricDeviceType): Promise<string | null> {
    return rdService.findInstalledPackage(getCandidates(deviceType));
  },

  async checkConnectivity(
    deviceType: BiometricDeviceType,
  ): Promise<DeviceConnectivityStatus> {
    const packageName = await this.resolvePackage(deviceType);
    if (!packageName) {
      return {
        deviceType,
        installed: false,
        packageName: null,
        ready: false,
        message:
          deviceType === 'morpho'
            ? 'Morpho RD Service app not found. Install Morpho/SCL RD Service.'
            : 'Mantra RD Service app not found. Install Mantra RD Service.',
      };
    }

    try {
      const info = await rdService.deviceInfo(packageName);
      const ready = Boolean(info.ready);
      return {
        deviceType,
        installed: true,
        packageName,
        ready,
        info,
        message: ready
          ? 'Device connected and READY. Scanner light will turn on during capture.'
          : 'RD Service opened but device is NOT READY. Connect USB/OTG fingerprint device and retry.',
      };
    } catch (error) {
      return {
        deviceType,
        installed: true,
        packageName,
        ready: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to read device info from RD Service.',
      };
    }
  },

  async capture(
    deviceType: BiometricDeviceType,
    packageName?: string | null,
  ): Promise<RdCaptureResult & { packageName: string }> {
    const resolved =
      packageName || (await this.resolvePackage(deviceType));
    if (!resolved) {
      throw new Error(
        `${deviceType.toUpperCase()} RD Service app is not installed on this phone.`,
      );
    }

    const result = await rdService.captureFingerprint(
      resolved,
      DEFAULT_PID_OPTIONS,
    );

    if (!result.success) {
      throw new Error(
        result.errInfo ||
          `Fingerprint capture failed${result.errCode ? ` (${result.errCode})` : ''}. Keep finger until LED turns off.`,
      );
    }

    return { ...result, packageName: resolved };
  },
};
