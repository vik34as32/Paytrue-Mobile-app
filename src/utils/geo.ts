import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';

export interface GeoPoint {
  latitude: string;
  longitude: string;
}

const DELHI_PLACEHOLDER: GeoPoint = {
  latitude: '28.6139',
  longitude: '77.2090',
};

const isPlaceholderGeo = (point: GeoPoint): boolean => {
  const lat = Number(point.latitude);
  const lng = Number(point.longitude);
  return (
    Math.abs(lat - Number(DELHI_PLACEHOLDER.latitude)) < 0.0002 &&
    Math.abs(lng - Number(DELHI_PLACEHOLDER.longitude)) < 0.0002
  );
};

const toGeoPoint = (latitude?: number, longitude?: number): GeoPoint | null => {
  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return null;
  }
  return {
    latitude: latitude.toFixed(6),
    longitude: longitude.toFixed(6),
  };
};

export const requestLocationPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }

  const fineGranted = await PermissionsAndroid.check(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  );
  if (fineGranted) {
    return true;
  }

  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location permission',
      message:
        'PayTrue needs your current GPS location for AEPS merchant login.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    },
  );

  if (result === PermissionsAndroid.RESULTS.GRANTED) {
    return true;
  }

  if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
    return false;
  }

  const coarse = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
  );
  return coarse === PermissionsAndroid.RESULTS.GRANTED;
};

const readNativePosition = (
  enableHighAccuracy: boolean,
  timeout: number,
  maximumAge: number,
): Promise<GeoPoint> =>
  new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      pos => {
        const point = toGeoPoint(pos?.coords?.latitude, pos?.coords?.longitude);
        if (!point) {
          reject(new Error('Invalid GPS coordinates'));
          return;
        }
        resolve(point);
      },
      err => {
        reject(
          new Error(
            err?.message ||
              'Unable to fetch current location. Please enable GPS.',
          ),
        );
      },
      {
        enableHighAccuracy,
        timeout,
        maximumAge,
      },
    );
  });

const persistGeo = async (point: GeoPoint) => {
  if (isPlaceholderGeo(point)) {
    return;
  }
  await aepsLocalCache.setGeo({
    ...point,
    updatedAt: new Date().toISOString(),
  });
};

/**
 * Always reads the device GPS. AEPS login must never send dummy Delhi coords.
 */
export async function getGeoPoint(
  options?: { forceLive?: boolean },
): Promise<GeoPoint> {
  const forceLive = options?.forceLive !== false;

  Geolocation.setRNConfiguration({
    skipPermissionRequests: false,
    authorizationLevel: 'whenInUse',
    enableBackgroundLocationUpdates: false,
    locationProvider: 'auto',
  });

  if (Platform.OS === 'ios') {
    Geolocation.requestAuthorization();
  }

  const allowed = await requestLocationPermission();
  if (!allowed) {
    throw new Error(
      'Location permission denied. Enable location for AEPS login.',
    );
  }

  try {
    const live = await readNativePosition(true, 20000, forceLive ? 0 : 5000);
    await persistGeo(live);
    return live;
  } catch {
    const network = await readNativePosition(false, 12000, forceLive ? 0 : 10000);
    await persistGeo(network);
    return network;
  }
}
