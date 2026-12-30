import type { DmtTransactionItem } from '@/modules/dmt/types';

export type DmtStackParamList = {
  DmtHome: undefined;
  RmtSearch: undefined;
  CustomerRegistration: { mobile?: string } | undefined;
  VerifyOtp: undefined;
  CustomerDetails: undefined;
  DmtBioDevice: undefined;
  DmtBioCapture: {
    deviceType: 'morpho' | 'mantra';
    packageName: string;
  };
  BeneficiaryList: undefined;
  AddBeneficiary: undefined;
  BankVerification: undefined;
  BeneficiaryOtp: undefined;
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
  EnterMpin: undefined;
  ConfirmTransfer: undefined;
  TransferOtp: undefined;
  Processing: undefined;
  SuccessReceipt: undefined;
  DmtLedger: undefined;
  DmtLedgerDetail: { transaction: DmtTransactionItem };
};
