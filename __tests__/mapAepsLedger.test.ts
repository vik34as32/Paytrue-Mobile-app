import { mapAepsLedgerPage } from '@/modules/aeps/utils/mapAepsLedger';

const liveCwPage = {
  records: [
    {
      id: '6a297b19-24a8-4132-9bf3-37b65e36e88e',
      referenceId: 'AEPS-1790480220927-key1ohuh',
      transactionType: 'CASH_WITHDRAWAL',
      customerMobile: '8708179338',
      amount: 4,
      bankName: 'INDIAN BANK',
      bankIIN: '607105',
      aadhaarMasked: 'XXXXXXXX6720',
      status: 'FAILED',
      message: 'Amount must be greater than 100',
      createdAt: '2026-09-27T03:37:02.345Z',
    },
    {
      id: '24465907-be29-4381-add0-980366b5be7b',
      referenceId: 'AEPS-1784210221071-79hd2xo6',
      transactionType: 'CASH_WITHDRAWAL',
      customerMobile: '9050551114',
      amount: 100,
      creditAmount: 100,
      bankName: 'State Bank of India',
      accountNumber: 'xxxxxxxx4382',
      aadhaarMasked: 'XXXXXXXX4382',
      status: 'SUCCESS',
      statusCode: 'TXN',
      message: 'Transaction Successful',
      rrn: '619744984854',
      txnId: '1260716192703SXJEX',
      createdAt: '2026-07-16T13:57:03.168Z',
    },
  ],
  summary: [{ transactionType: 'CASH_WITHDRAWAL', count: 1, totalAmount: 100 }],
  meta: { total: 2, page: 1, limit: 100, totalPages: 1 },
};

describe('mapAepsLedgerPage live records', () => {
  it('reads data.records and keeps bank, amount, status, failure message', () => {
    const page = mapAepsLedgerPage(liveCwPage, 1, 100);
    expect(page.items).toHaveLength(2);
    expect(page.total).toBe(2);
    expect(page.hasMore).toBe(false);

    const failed = page.items[0];
    expect(failed.serviceKey).toBe('CASH_WITHDRAWAL');
    expect(failed.status).toBe('FAILED');
    expect(failed.amount).toBe(4);
    expect(failed.bankName).toBe('INDIAN BANK');
    expect(failed.responseMessage).toBe('Amount must be greater than 100');
    expect(failed.customerMobile).toBe('8708179338');

    const ok = page.items[1];
    expect(ok.status).toBe('SUCCESS');
    expect(ok.creditAmount).toBe(100);
    expect(ok.rrn).toBe('619744984854');
    expect(ok.accountNumber).toBe('xxxxxxxx4382');
    expect(ok.transactionId).toBe('1260716192703SXJEX');
  });

  it('reads nested PayTrue envelope data.records', () => {
    const page = mapAepsLedgerPage(
      {
        success: true,
        message: 'AEPS ledger fetched',
        data: liveCwPage,
      },
      1,
      100,
    );
    expect(page.items).toHaveLength(2);
    expect(page.items[0].referenceId).toBe('AEPS-1790480220927-key1ohuh');
  });
});
