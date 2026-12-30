import { toWebCashWithdrawalPayload } from '@/modules/aeps/services/aepsCashWithdrawal';

describe('AEPS cash-withdrawal live payload', () => {
  it('sends the same keys as web, with amount as a string and dual bank/mobile/aadhaar fields', () => {
    const payload = toWebCashWithdrawalPayload({
      latitude: '29.4183833',
      longitude: '76.9891813',
      externalRef: 'AEPS-1790480220927-key1ohuh',
      aadhaar: '674286216720',
      amount: '4',
      bankIIN: '607105',
      biometricData: { dc: 'bf6abe78-6562-4b80-8c85-b49de9b5a39c', ci: '20280813' },
      mobile: '8708179338',
      serviceId: 'b4bd0a6a-3b90-4df8-b234-6744054ac917',
    });

    expect(payload).toEqual({
      latitude: '29.4183833',
      longitude: '76.9891813',
      externalRef: 'AEPS-1790480220927-key1ohuh',
      aadhaar: '674286216720',
      aadhaarNumber: '674286216720',
      amount: '4',
      bankIIN: '607105',
      bankiin: '607105',
      biometricData: { dc: 'bf6abe78-6562-4b80-8c85-b49de9b5a39c', ci: '20280813' },
      captureType: 'FINGER',
      mobile: '8708179338',
      mobileNumber: '8708179338',
      serviceId: 'b4bd0a6a-3b90-4df8-b234-6744054ac917',
    });
    expect(typeof payload.amount).toBe('string');
    expect(payload).not.toHaveProperty('referenceKey');
    expect(payload).not.toHaveProperty('serviceCode');
    expect(payload).not.toHaveProperty('subServiceId');
  });
});
