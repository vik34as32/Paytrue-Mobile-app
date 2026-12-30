/**
 * App version shown in Profile and about surfaces.
 * Keep in sync with android/app/build.gradle (versionName / versionCode).
 */
export const APP_VERSION = {
  name: 'PayTrue Retailer',
  version: '1.0',
  build: 1,
} as const;

export const getAppVersionLabel = (): string =>
  `Version ${APP_VERSION.version} (${APP_VERSION.build})`;

export const getAppVersionFullLabel = (): string =>
  `${APP_VERSION.name} · v${APP_VERSION.version}`;
