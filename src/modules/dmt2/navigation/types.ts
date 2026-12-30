import type { Dmt2TransactionItem } from '@/modules/dmt2/types';

export type Dmt2StackParamList = {
  Dmt2Home: undefined;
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
  ConfirmTransfer: undefined;
  Processing: undefined;
  SuccessReceipt: undefined;
  Dmt2Ledger: undefined;
  Dmt2LedgerDetail: { transaction: Dmt2TransactionItem };
};
