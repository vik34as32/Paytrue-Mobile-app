import type { JsonMap } from '@/modules/aeps/api/aeps.api';
import {
  asRecord,
  pickAepsLoginSessionKey,
  pickReferenceKey,
  pickString,
} from '@/modules/aeps/utils/aepsHelpers';

export interface AepsHealthStatus {
  isLoggedIn: boolean;
  message: string;
  referenceKey: string;
  raw: JsonMap;
}

/**
 * Normalize GET /api/v1/aeps/health into a login gate decision.
 * Prefers session.isLoggedIn (PayTrue daily login) then dailyLogin.isLoggedIn.
 */
export const mapAepsHealth = (payload: unknown): AepsHealthStatus => {
  const root = asRecord(payload) || {};
  const nested = asRecord(root.data) || root;
  const session =
    asRecord(root.session) ||
    asRecord(nested.session) ||
    null;
  const daily =
    asRecord(root.dailyLogin) ||
    asRecord(root.daily_login) ||
    asRecord(nested.dailyLogin) ||
    asRecord(nested.daily_login) ||
    session;

  let isLoggedIn = false;
  if (typeof session?.isLoggedIn === 'boolean') {
    isLoggedIn = session.isLoggedIn;
  } else if (typeof daily?.isLoggedIn === 'boolean') {
    isLoggedIn = daily.isLoggedIn;
  } else if (typeof daily?.loggedIn === 'boolean') {
    isLoggedIn = daily.loggedIn;
  } else if (typeof nested.isLoggedIn === 'boolean') {
    isLoggedIn = nested.isLoggedIn;
  } else {
    const status = pickString(daily || nested, [
      'status',
      'loginStatus',
      'dailyLoginStatus',
      'actcode',
    ]).toUpperCase();
    isLoggedIn =
      status === 'LOGGED_IN' ||
      status === 'LOGGEDIN' ||
      status === 'ACTIVE' ||
      status === 'SUCCESS' ||
      status === 'TRUE' ||
      status === 'TXN';
  }

  const message =
    pickString(daily || nested, [
      'message',
      'statusMessage',
      'loginStatus',
      'status',
    ]) ||
    (isLoggedIn ? 'Daily login active' : 'Daily login required');

  return {
    isLoggedIn,
    message,
    referenceKey:
      pickAepsLoginSessionKey(root) ||
      pickReferenceKey(root) ||
      pickReferenceKey(daily) ||
      pickReferenceKey(nested),
    raw: root,
  };
};
