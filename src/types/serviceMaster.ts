export interface ServiceMasterItem {
  id: string;
  serviceName: string;
  serviceCode: string;
  parentId: string | null;
  description: string;
  icon: string;
  displayOrder: number;
  isParent: boolean;
  status: string;
  children: ServiceMasterItem[];
}

export interface ResolvedServiceContext {
  /** UUID sent on transaction APIs — child.id when sub-service used, else parent.id */
  serviceId: string;
  /** Parent catalog UUID */
  parentServiceId: string;
  /** Child catalog UUID (empty when parent-only) */
  subServiceId: string;
  serviceCode: string;
  subServiceCode: string;
  serviceName: string;
  subServiceName: string;
}

export interface ServiceMasterCache {
  services: ServiceMasterItem[];
  subServices: ServiceMasterItem[];
  lastUpdated: string | null;
}

/** Logical lookup keys only — never UUIDs. Matched against Service Master names/codes. */
export const ServiceLookup = {
  DMT: {
    parent: 'DMT',
    /** Child serviceId used on DMT transfer APIs */
    imps: 'Money Transfer (IMPS)',
    neft: 'Money Transfer (NEFT)',
    rtgs: 'Money Transfer (RTGS)',
    bankVerification: 'Bank Account Verification',
  },
  DMT2: {
    parent: 'DMT2',
    imps: 'Money Transfer (IMPS)',
    neft: 'Money Transfer (NEFT)',
    rtgs: 'Money Transfer (RTGS)',
  },
  DMT3: {
    /**
     * Retailer services catalog parent for DMT3:
     *   serviceCode = "104", serviceName = "dmt 3"
     * Payout/commission send this parent's UUID + code.
     * Mode is only `transferMode` (IMPS|NEFT|RTGS) — no mode child ids.
     */
    parent: '104',
    imps: 'IMPS',
    neft: 'NEFT',
    rtgs: 'RTGS',
  },
  AEPS: {
    parent: 'AEPS',
    /** Child serviceIds used on AEPS transaction APIs */
    cashWithdrawal: 'Cash Withdrawal',
    balanceEnquiry: 'Balance Enquiry',
    miniStatement: 'Mini Statement',
    cashDeposit: 'Cash Deposit',
    aadhaarPay: 'Aadhaar Pay',
  },
  UPI: {
    /** UPI ATM Generate QR uses parent UPI serviceId */
    parent: 'UPI',
    atm: 'UPI ATM',
  },
  BAV: {
    /** Bank Account Verification uses parent serviceId */
    parent: 'Bank Account Verification',
    verify: 'Bank Account Verification',
  },
} as const;
