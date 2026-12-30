import { isAepsDailyLoginSuccess, pickAepsLoginSessionKey, pickReferenceKey } from '@/modules/aeps/utils/aepsHelpers';

describe('pickReferenceKey', () => {
  it('reads nested InstantPay login envelopes', () => {
    expect(
      pickReferenceKey({
        success: true,
        data: {
          status: 'SUCCESS',
          data: { referenceKey: 'daily-login-key-123' },
        },
      }),
    ).toBe('daily-login-key-123');
  });

  it('reads wrapper-level referenceKey beside data', () => {
    expect(
      pickReferenceKey({
        success: true,
        referenceKey: 'wrapper-key-987654',
        data: { retailerId: 'R1' },
      }),
    ).toBe('wrapper-key-987654');
  });

  it('accepts a raw string payload', () => {
    expect(pickReferenceKey('merchant-login-abcdef')).toBe(
      'merchant-login-abcdef',
    );
  });
});

describe('pickAepsLoginSessionKey', () => {
  it('reads PayTrue daily-login session.id', () => {
    expect(
      pickAepsLoginSessionKey({
        success: true,
        message: 'AEPS daily login successful',
        session: {
          id: '9af50dfd-a8d3-4684-be0e-5369cf2acd1f',
          isLoggedIn: true,
          outletId: '695331',
        },
        provider: { statuscode: 'TXN', actcode: 'LOGGEDIN' },
      }),
    ).toBe('9af50dfd-a8d3-4684-be0e-5369cf2acd1f');
  });

  it('treats LOGGEDIN session as success', () => {
    expect(
      isAepsDailyLoginSuccess({
        session: { id: '9af50dfd-a8d3-4684-be0e-5369cf2acd1f', isLoggedIn: true },
        provider: { statuscode: 'TXN', actcode: 'LOGGEDIN' },
      }),
    ).toBe(true);
  });
});


describe('pickReferenceKey', () => {
  it('reads nested InstantPay login envelopes', () => {
    expect(
      pickReferenceKey({
        success: true,
        data: {
          status: 'SUCCESS',
          data: { referenceKey: 'daily-login-key-123' },
        },
      }),
    ).toBe('daily-login-key-123');
  });

  it('reads wrapper-level referenceKey beside data', () => {
    expect(
      pickReferenceKey({
        success: true,
        referenceKey: 'wrapper-key-987654',
        data: { retailerId: 'R1' },
      }),
    ).toBe('wrapper-key-987654');
  });

  it('accepts a raw string payload', () => {
    expect(pickReferenceKey('merchant-login-abcdef')).toBe(
      'merchant-login-abcdef',
    );
  });
});
