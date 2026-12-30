import {
  pickTxnField,
  pickTxnNumber,
  pickTxnStatus,
} from '@/modules/aeps/utils/aepsHelpers';

/** Shape returned by aepsApi.balanceEnquiry unwrap (`data` object). */
const unwrappedLiveBe = {
  transaction: {
    id: '8f5002a2-eda3-4a93-bf8c-9e661dc86eb0',
    referenceId: 'AEPS-1790479634185-45tca6tf',
    transactionType: 'BALANCE_ENQUIRY',
    customerMobile: '8708179338',
    amount: null,
    gstAmount: 0,
    bankName: 'INDIAN BANK',
    bankIIN: '607105',
    accountNumber: 'xxxxxxxx6720',
    customerName: null,
    aadhaarMasked: 'XXXXXXXX6720',
    status: 'SUCCESS',
    statusCode: 'TXN',
    message: 'Transaction Successful',
    rrn: '00',
    bankRRN: null,
    txnId: '1260927085715NVQNU',
    createdAt: '2026-09-27T03:27:16.884Z',
  },
  provider: {
    statuscode: 'TXN',
    status: 'Transaction Successful',
    data: {
      externalRef: 'AEPS-1790479634185-45tca6tf',
      bankName: 'INDIAN BANK',
      accountNumber: 'xxxxxxxx6720',
      ipayId: '1260927085715NVQNU',
      payableValue: '0.00',
      transactionValue: '0.00',
      openingBalance: '50089.37',
      closingBalance: '50089.37',
      operatorId: '00',
      bankAccountBalance: '4.00',
      miniStatement: [],
      isOnusTxn: false,
    },
  },
  wallet: {
    charges: 0,
    gst: 0,
    creditedAmount: 0,
    debitAmount: 0,
    openingBalance: null,
    closingBalance: null,
  },
};

describe('AEPS balance enquiry mapping', () => {
  it('reads bankAccountBalance, not wallet opening/closing', () => {
    const balance = pickTxnNumber(unwrappedLiveBe, [
      'bankAccountBalance',
      'accountBalance',
      'availableBalance',
      'bankBalance',
    ]);
    expect(balance).toBe(4);
    expect(balance).not.toBe(50089.37);
  });

  it('reads bank name and masked account from transaction', () => {
    expect(pickTxnField(unwrappedLiveBe, ['bankName'])).toBe('INDIAN BANK');
    expect(pickTxnField(unwrappedLiveBe, ['accountNumber'])).toBe(
      'xxxxxxxx6720',
    );
    expect(pickTxnField(unwrappedLiveBe, ['txnId', 'ipayId'])).toBe(
      '1260927085715NVQNU',
    );
  });

  it('treats transaction.status SUCCESS as success', () => {
    expect(pickTxnStatus(unwrappedLiveBe)).toBe('SUCCESS');
  });
});
