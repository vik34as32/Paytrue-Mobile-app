import { mapMiniStatementModalView } from '@/modules/aeps/utils/mapMiniStatementModalView';
import type { AepsTxnResult } from '@/modules/aeps/types';

const liveMiniStatement = {
  transaction: {
    id: 'bb4fd11a-494a-4147-9b38-9b2b0d40c68b',
    referenceId: 'AEPS-1790961092818-7ju2luhj',
    transactionType: 'MINI_STATEMENT',
    customerMobile: '8708179338',
    bankName: 'INDIAN BANK',
    bankIIN: '607105',
    accountNumber: 'xxxxxxxx6720',
    aadhaarMasked: 'XXXXXXXX6720',
    status: 'SUCCESS',
    statusCode: 'TXN',
    message: 'Transaction Successful',
    rrn: '627522755181',
    txnId: '1261002224135FWQLL',
    createdAt: '2026-10-02T17:11:35.423Z',
  },
  provider: {
    statuscode: 'TXN',
    status: 'Transaction Successful',
    data: {
      externalRef: 'AEPS-1790961092818-7ju2luhj',
      bankName: 'INDIAN BANK',
      accountNumber: 'xxxxxxxx6720',
      ipayId: 'P261002224133WSXMP',
      payableValue: '0.98',
      openingBalance: '79028.02',
      closingBalance: '79029.00',
      operatorId: '627522755181',
      bankAccountBalance: null,
      miniStatement: [],
    },
    timestamp: '2026-10-02 22:41:35',
    orderid: '1261002224135FWQLL',
  },
  wallet: { charges: 0, gst: 0 },
};

describe('mapMiniStatementModalView', () => {
  it('maps live mini-statement transaction fields for the popup', () => {
    const result = {
      service: 'mini_statement',
      status: 'SUCCESS',
      externalRef: 'AEPS-1790961092818-7ju2luhj',
      amount: 0,
      balance: NaN,
      rrn: '627522755181',
      transactionId: '1261002224135FWQLL',
      message: 'Transaction Successful',
      miniStatement: [],
      bankName: 'INDIAN BANK',
      accountNumber: 'xxxxxxxx6720',
      raw: liveMiniStatement,
    } as unknown as AepsTxnResult;

    const view = mapMiniStatementModalView(result);
    expect(view.bankName).toBe('INDIAN BANK');
    expect(view.accountNumber).toBe('xxxxxxxx6720');
    expect(view.customerMobile).toBe('8708179338');
    expect(view.rrn).toBe('627522755181');
    expect(view.transactionId).toBe('1261002224135FWQLL');
    expect(view.ipayId).toBe('P261002224133WSXMP');
    expect(view.status).toBe('SUCCESS');
    expect(Number.isFinite(view.bankAccountBalance)).toBe(false);
    expect(view.payableValue).toBeCloseTo(0.98);
    expect(view.rows).toEqual([]);
  });
});
