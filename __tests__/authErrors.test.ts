import {
  pickLoginToken,
  pickRequiresOtp,
} from '@/utils/authErrors';
import { maskEmail, maskMobile } from '@/utils/maskIdentifier';

describe('pickRequiresOtp', () => {
  it('detects explicit requiresOtp even when user is present', () => {
    expect(
      pickRequiresOtp({
        success: true,
        requiresOtp: true,
        loginToken: 'challenge-token',
        data: { user: { id: '1', mobile: '9876543210' } },
      }),
    ).toBe(true);
  });

  it('treats loginToken without access/refresh as an OTP challenge', () => {
    expect(
      pickRequiresOtp({
        success: true,
        loginToken: 'challenge-token',
      }),
    ).toBe(true);
    expect(pickLoginToken({ loginToken: 'challenge-token' })).toBe(
      'challenge-token',
    );
  });

  it('does not require OTP when an explicit session token exists', () => {
    expect(
      pickRequiresOtp({
        success: true,
        loginToken: 'session-jwt',
        accessToken: 'session-jwt',
        refreshToken: 'refresh',
        user: { id: '1' },
      }),
    ).toBe(false);
  });

  it('detects mfaToken as OTP challenge', () => {
    expect(
      pickRequiresOtp({
        success: true,
        loginToken: 'challenge',
        mfaToken: 'mfa-1',
      }),
    ).toBe(true);
  });
});

describe('maskIdentifier', () => {
  it('masks Indian mobile numbers', () => {
    expect(maskMobile('9876543210')).toBe('******3210');
  });

  it('masks email local-part', () => {
    expect(maskEmail('retailer@paytrue.in')).toBe('r***@paytrue.in');
  });
});
