import type { Dmt3TransactionItem } from '@/modules/dmt3/types';

export type Dmt3StackParamList = {
  Dmt3Home: undefined;
  RmtSearch: undefined;
  CustomerRegistration: { mobile?: string } | undefined;
  VerifyOtp: undefined;
  BeneficiaryList: undefined;
  AddBeneficiary: undefined;
  TransferMoney:
    | {
        beneficiaryId: string;
        beneficiaryName: string;
        accountNumber: string;
        bankName: string;
        ifsc: string;
        senderMobile: string;
      }
    | undefined;
  ConfirmTransfer:
    | {
        senderMobile?: string;
        accountNumber?: string;
      }
    | undefined;
  Processing: undefined;
  SuccessReceipt: undefined;
  Dmt3Success: { transaction?: unknown } | undefined;
  Dmt3Ledger: { period?: 'today' | 'all' } | undefined;
  Dmt3LedgerDetail: { transaction: Dmt3TransactionItem };
  Dmt3AdminLedger: undefined;
  Dmt3AdminLedgerDetail: { transaction: Dmt3TransactionItem };
};
