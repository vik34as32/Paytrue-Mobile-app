import { NativeModules, Platform } from 'react-native';

export interface RdDeviceInfoResult {
  resultCode: number;
  dnc?: string | null;
  dnr?: string | null;
  rdServiceInfo?: string | null;
  raw?: string | null;
  ready: boolean;
}

export interface RdCaptureResult {
  success: boolean;
  pidData?: string | null;
  errCode?: string | null;
  errInfo?: string | null;
  raw?: string | null;
}

type RdServiceNative = {
  isAppInstalled(packageName: string): Promise<boolean>;
  findInstalledPackage(packageNamesCsv: string): Promise<string | null>;
  listRdPackages(): Promise<string[]>;
  deviceInfo(packageName: string): Promise<RdDeviceInfoResult>;
  captureFingerprint(
    packageName: string,
    pidOptions: string,
  ): Promise<RdCaptureResult>;
};

const LINKING_ERROR =
  'RdService native module is not linked. Rebuild the Android app after native changes.';

const NativeRdService: RdServiceNative | undefined = NativeModules.RdService;

const getModule = (): RdServiceNative => {
  if (Platform.OS !== 'android') {
    throw new Error('RD Service biometric capture is only supported on Android.');
  }
  if (!NativeRdService) {
    throw new Error(LINKING_ERROR);
  }
  return NativeRdService;
};

/** Production PidOptions – turns scanner LED on and captures fingerprint. */
export const DEFAULT_PID_OPTIONS = `<?xml version="1.0"?><PidOptions ver="1.0"><Opts fCount="1" fType="2" iCount="0" pCount="0" format="0" pidVer="2.0" timeout="20000" posh="UNKNOWN" env="P" /></PidOptions>`;

export const rdService = {
  isAppInstalled(packageName: string): Promise<boolean> {
    return getModule().isAppInstalled(packageName);
  },

  findInstalledPackage(packageNames: string[]): Promise<string | null> {
    return getModule().findInstalledPackage(packageNames.join(','));
  },

  listRdPackages(): Promise<string[]> {
    return getModule().listRdPackages();
  },

  deviceInfo(packageName: string): Promise<RdDeviceInfoResult> {
    return getModule().deviceInfo(packageName);
  },

  captureFingerprint(
    packageName: string,
    pidOptions: string = DEFAULT_PID_OPTIONS,
  ): Promise<RdCaptureResult> {
    return getModule().captureFingerprint(packageName, pidOptions);
  },
};
