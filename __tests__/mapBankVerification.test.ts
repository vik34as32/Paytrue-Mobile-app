import { mapBankVerification } from '@/modules/dmt/hooks/useVerifyBank';

const fallback = {
  accountNumber: '11812151002514',
  ifsc: 'PUNB0244200',
};

describe('mapBankVerification', () => {
  it('reads nested InstantPay-style nameAtBank', () => {
    const result = mapBankVerification(
      {
        statuscode: 'TXN',
        data: { nameAtBank: 'VIKAS KUMAR', accountNumber: '11812151002514' },
      },
      fallback,
    );
    expect(result.verifiedName).toBe('VIKAS KUMAR');
    expect(result.accountHolder).toBe('VIKAS KUMAR');
  });

  it('reads double-nested accountName', () => {
    const result = mapBankVerification(
      {
        status: 'SUCCESS',
        data: {
          status: 'SUCCESS',
          data: { accountName: 'VIKAS KUMAR' },
        },
      },
      fallback,
    );
    expect(result.verifiedName).toBe('VIKAS KUMAR');
  });

  it('ignores status strings in name', () => {
    const result = mapBankVerification(
      { name: 'SUCCESS', data: { account_holder_name: 'Ram Lal' } },
      fallback,
    );
    expect(result.verifiedName).toBe('Ram Lal');
  });

  it('reads unwrapped payee.name from bank-account/verify', () => {
    const result = mapBankVerification(
      {
        verified: true,
        statuscode: 'TXN',
        payee: {
          name: 'GOOD LINK SERVICES',
          account: '50200102806490',
          ifsc: 'HDFC0999999',
          nameMatchPercent: 37.2,
        },
        raw: {
          data: {
            payee: {
              name: 'GOOD LINK SERVICES',
              ifscDetails: { bankName: 'HDFC BANK', branchName: 'RTGSHO' },
            },
          },
        },
      },
      fallback,
    );
    expect(result.verifiedName).toBe('GOOD LINK SERVICES');
    expect(result.accountHolder).toBe('GOOD LINK SERVICES');
    expect(result.bankName).toBe('HDFC BANK');
  });

  it('reads wrapped response.data.payee.name', () => {
    const result = mapBankVerification(
      {
        success: true,
        data: {
          verified: true,
          payee: { name: 'GOOD LINK SERVICES' },
        },
      },
      fallback,
    );
    expect(result.verifiedName).toBe('GOOD LINK SERVICES');
  });
});
