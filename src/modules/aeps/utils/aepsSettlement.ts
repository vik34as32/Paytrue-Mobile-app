import type {
  AepsFinalOutcome,
  AepsServiceType,
  AepsTxnResult,
} from '@/modules/aeps/types';
import {
  asRecord,
  isFailedAepsStatus,
  isSuccessAepsStatus,
  pickString,
  pickTxnField,
  pickTxnNumber,
  pickTxnStatus,
} from '@/modules/aeps/utils/aepsHelpers';

export type ProcessingStepStatus = 'pending' | 'active' | 'done' | 'failed';

export interface AepsProcessingStep {
  id: string;
  title: string;
  status: ProcessingStepStatus;
}

export interface AepsSettlementStatuses {
  providerStatus: string;
  walletStatus: string;
  ledgerStatus: string;
  transactionStatus: string;
}

export type { AepsFinalOutcome };

const layersOf = (payload: unknown): Record<string, unknown>[] => {
  const root = asRecord(payload);
  if (!root) {
    return [];
  }
  return [
    root,
    asRecord(root.data),
    asRecord(root.result),
    asRecord(asRecord(root.data)?.data),
    asRecord(root.settlement),
    asRecord(asRecord(root.data)?.settlement),
    asRecord(root.wallet),
    asRecord(asRecord(root.data)?.wallet),
  ].filter(Boolean) as Record<string, unknown>[];
};

const pickAcross = (payload: unknown, keys: string[]): string => {
  for (const layer of layersOf(payload)) {
    const value = pickString(layer, keys);
    if (value) {
      return value;
    }
  }
  return '';
};

export const requiresWalletSettlement = (
  service: AepsServiceType | null | undefined,
): boolean => service === 'cash_deposit' || service === 'cash_withdrawal';

export const pickSettlementStatuses = (
  payload: unknown,
): AepsSettlementStatuses => {
  const overall = pickTxnStatus(payload);
  return {
    providerStatus:
      pickAcross(payload, [
        'providerStatus',
        'bankStatus',
        'npciStatus',
        'aepsStatus',
        'gatewayStatus',
      ]) || overall,
    walletStatus: pickAcross(payload, [
      'walletStatus',
      'walletSettlementStatus',
      'settlementStatus',
      'debitStatus',
      'creditStatus',
      'walletTxnStatus',
    ]),
    ledgerStatus: pickAcross(payload, [
      'ledgerStatus',
      'ledgerUpdateStatus',
      'accountingStatus',
    ]),
    transactionStatus:
      pickAcross(payload, [
        'transactionStatus',
        'finalStatus',
        'overallStatus',
        'txnStatus',
      ]) || overall,
  };
};

/** Soft proof wallet moved when backend omits an explicit walletStatus. */
export const hasWalletUpdateEvidence = (payload: unknown): boolean => {
  const walletDebit = pickTxnNumber(
    payload,
    ['walletDebit', 'debitAmount', 'finalDebit', 'totalDebit'],
    NaN,
  );
  const walletCredit = pickTxnNumber(
    payload,
    ['walletCredit', 'creditAmount', 'creditedAmount', 'settlementAmount'],
    NaN,
  );
  const opening = pickTxnNumber(
    payload,
    [
      'openingBalance',
      'openBalance',
      'balanceBefore',
      'walletOpeningBalance',
    ],
    NaN,
  );
  const closing = pickTxnNumber(
    payload,
    [
      'closingBalance',
      'closeBalance',
      'balanceAfter',
      'walletClosingBalance',
    ],
    NaN,
  );

  if (Number.isFinite(walletDebit) || Number.isFinite(walletCredit)) {
    return true;
  }
  if (Number.isFinite(opening) && Number.isFinite(closing)) {
    return true;
  }

  const flag = pickAcross(payload, [
    'walletUpdated',
    'walletSettled',
    'isWalletUpdated',
    'walletUpdateSuccess',
  ]);
  return /^(true|yes|1|success|successful|completed)$/i.test(flag.trim());
};

/**
 * Full success for CD/CW requires provider SUCCESS and wallet (+ ledger when present) SUCCESS.
 * Missing wallet confirmation after provider success ⇒ PENDING (never success yet).
 */
export const evaluateSettlementOutcome = (
  payload: unknown,
  options?: { requireWalletFields?: boolean },
): {
  outcome: AepsFinalOutcome;
  statuses: AepsSettlementStatuses;
  reason: string;
} => {
  const statuses = pickSettlementStatuses(payload);
  const requireWallet = options?.requireWalletFields !== false;
  const providerMessage = pickTxnField(
    payload,
    ['message', 'statusDesc', 'statusMessage', 'failureReason', 'providerMessage'],
    '',
  );

  if (isFailedAepsStatus(statuses.providerStatus)) {
    return {
      outcome: 'FAILED',
      statuses,
      reason: providerMessage || 'Bank transaction failed',
    };
  }

  if (!isSuccessAepsStatus(statuses.providerStatus)) {
    return {
      outcome: 'PENDING',
      statuses,
      reason: providerMessage || 'Waiting for bank response',
    };
  }

  // Provider SUCCESS from here
  if (requireWallet) {
    const walletOk =
      (statuses.walletStatus && isSuccessAepsStatus(statuses.walletStatus)) ||
      (!statuses.walletStatus && hasWalletUpdateEvidence(payload));

    if (statuses.walletStatus && isFailedAepsStatus(statuses.walletStatus)) {
      return {
        outcome: 'FAILED',
        statuses,
        reason: providerMessage || 'Wallet update failed',
      };
    }

    if (!walletOk) {
      if (statuses.walletStatus) {
        return {
          outcome: 'PENDING',
          statuses,
          reason: 'Wallet update in progress',
        };
      }
      return {
        outcome: 'PENDING',
        statuses,
        reason: 'Waiting for wallet update',
      };
    }
  }

  if (statuses.ledgerStatus) {
    if (isFailedAepsStatus(statuses.ledgerStatus)) {
      return {
        outcome: 'FAILED',
        statuses,
        reason: providerMessage || 'Ledger update failed',
      };
    }
    if (!isSuccessAepsStatus(statuses.ledgerStatus)) {
      return {
        outcome: 'PENDING',
        statuses,
        reason: 'Ledger update in progress',
      };
    }
  }

  if (
    statuses.transactionStatus &&
    isFailedAepsStatus(statuses.transactionStatus)
  ) {
    return {
      outcome: 'FAILED',
      statuses,
      reason: providerMessage || 'Transaction not completed',
    };
  }

  if (
    statuses.transactionStatus &&
    !isSuccessAepsStatus(statuses.transactionStatus) &&
    !isFailedAepsStatus(statuses.transactionStatus)
  ) {
    return {
      outcome: 'PENDING',
      statuses,
      reason: 'Finalizing transaction',
    };
  }

  return {
    outcome: 'SUCCESS',
    statuses,
    reason: 'Transaction completed',
  };
};

export const enrichTxnResultFromRaw = (
  result: AepsTxnResult,
  raw: Record<string, unknown>,
): AepsTxnResult => {
  const settlement = pickSettlementStatuses(raw);
  const evaluation = evaluateSettlementOutcome(raw, {
    requireWalletFields: requiresWalletSettlement(result.service),
  });

  const failedStatus = (() => {
    if (settlement.providerStatus && isFailedAepsStatus(settlement.providerStatus)) {
      return settlement.providerStatus;
    }
    if (settlement.walletStatus && isFailedAepsStatus(settlement.walletStatus)) {
      return settlement.walletStatus;
    }
    if (settlement.ledgerStatus && isFailedAepsStatus(settlement.ledgerStatus)) {
      return settlement.ledgerStatus;
    }
    if (
      settlement.transactionStatus &&
      isFailedAepsStatus(settlement.transactionStatus)
    ) {
      return settlement.transactionStatus;
    }
    return 'FAILED';
  })();

  return {
    ...result,
    status:
      evaluation.outcome === 'SUCCESS'
        ? 'SUCCESS'
        : evaluation.outcome === 'FAILED'
          ? failedStatus
          : result.status,
    providerStatus: settlement.providerStatus,
    walletStatus: settlement.walletStatus,
    ledgerStatus: settlement.ledgerStatus,
    transactionStatus: settlement.transactionStatus,
    finalOutcome: evaluation.outcome,
    settlementReason: evaluation.reason,
    customerName: pickTxnField(raw, [
      'customerName',
      'name',
      'beneficiaryName',
      'accountHolderName',
    ]),
    accountNumber: pickTxnField(raw, [
      'accountNumber',
      'account_number',
      'maskedAccountNumber',
      'maskedAccount',
      'accountNo',
      'accNo',
      'last4',
    ]),
    bankName: pickTxnField(raw, ['bankName', 'bank', 'bank_name']),
    walletDebit: pickTxnNumber(
      raw,
      ['walletDebit', 'debitAmount', 'finalDebit', 'totalDebit'],
      NaN,
    ),
    walletCredit: pickTxnNumber(
      raw,
      ['walletCredit', 'creditAmount', 'creditedAmount', 'settlementAmount'],
      NaN,
    ),
    openingBalance: pickTxnNumber(
      raw,
      [
        'openingBalance',
        'openBalance',
        'balanceBefore',
        'walletOpeningBalance',
      ],
      NaN,
    ),
    closingBalance: pickTxnNumber(
      raw,
      [
        'closingBalance',
        'closeBalance',
        'balanceAfter',
        'walletClosingBalance',
        'walletBalance',
      ],
      NaN,
    ),
    commission: pickTxnNumber(raw, ['commission', 'agentCommission'], NaN),
    message:
      pickTxnField(raw, [
        'message',
        'statusDesc',
        'statusMessage',
        'remark',
        'remarks',
        'providerMessage',
      ]) || result.message,
    rrn:
      pickTxnField(raw, ['rrn', 'RRN', 'bankRrn', 'bankRRN']) || result.rrn,
    transactionId:
      pickTxnField(raw, [
        'transactionId',
        'txnId',
        'ipayId',
        'orderId',
        'bankRef',
        'bankReference',
      ]) || result.transactionId,
    raw,
  };
};

type CashStepId = 'sent' | 'bio' | 'bank' | 'wallet' | 'ledger' | 'done';

const STEP_ORDER: CashStepId[] = [
  'sent',
  'bio',
  'bank',
  'wallet',
  'ledger',
  'done',
];

export const buildCashProcessingSteps = (
  service: 'cash_deposit' | 'cash_withdrawal',
  activeStep: CashStepId | 'start',
  options?: { failed?: boolean; failedStep?: CashStepId },
): AepsProcessingStep[] => {
  const walletTitle =
    service === 'cash_deposit'
      ? 'Updating wallet (debit)'
      : 'Updating wallet (credit)';

  const labels: Record<CashStepId, string> = {
    sent: 'Sending request to bank',
    bio: 'Biometric verified',
    bank: 'Waiting for bank response',
    wallet: walletTitle,
    ledger: 'Updating ledger',
    done: 'Transaction completed',
  };

  const activeIndex =
    activeStep === 'start' ? -1 : STEP_ORDER.indexOf(activeStep);
  const failed = options?.failed === true;
  const failedStep = options?.failedStep;

  return STEP_ORDER.map((id, index) => {
    let status: ProcessingStepStatus = 'pending';

    if (failed && failedStep === id) {
      status = 'failed';
    } else if (index < activeIndex) {
      status = 'done';
    } else if (index === activeIndex) {
      status = failed ? 'failed' : 'active';
    }

    // Biometric already captured before this screen
    if (id === 'bio' && activeStep !== 'start' && status === 'pending') {
      status = 'done';
    }

    return { id, title: labels[id], status };
  });
};

export const stepsFromSettlementProgress = (
  service: 'cash_deposit' | 'cash_withdrawal',
  statuses: AepsSettlementStatuses,
  outcome: AepsFinalOutcome | 'PROCESSING',
  options?: { walletEvidence?: boolean },
): AepsProcessingStep[] => {
  if (outcome === 'FAILED') {
    if (isFailedAepsStatus(statuses.providerStatus)) {
      return buildCashProcessingSteps(service, 'bank', {
        failed: true,
        failedStep: 'bank',
      });
    }
    if (isFailedAepsStatus(statuses.walletStatus)) {
      return buildCashProcessingSteps(service, 'wallet', {
        failed: true,
        failedStep: 'wallet',
      });
    }
    if (isFailedAepsStatus(statuses.ledgerStatus)) {
      return buildCashProcessingSteps(service, 'ledger', {
        failed: true,
        failedStep: 'ledger',
      });
    }
    return buildCashProcessingSteps(service, 'done', {
      failed: true,
      failedStep: 'done',
    });
  }

  if (outcome === 'SUCCESS') {
    return buildCashProcessingSteps(service, 'done');
  }

  if (!isSuccessAepsStatus(statuses.providerStatus)) {
    return buildCashProcessingSteps(service, 'bank');
  }

  const walletDone =
    (statuses.walletStatus && isSuccessAepsStatus(statuses.walletStatus)) ||
    options?.walletEvidence === true;

  if (!walletDone) {
    return buildCashProcessingSteps(service, 'wallet');
  }

  if (
    statuses.ledgerStatus &&
    !isSuccessAepsStatus(statuses.ledgerStatus) &&
    !isFailedAepsStatus(statuses.ledgerStatus)
  ) {
    return buildCashProcessingSteps(service, 'ledger');
  }

  if (
    statuses.transactionStatus &&
    !isSuccessAepsStatus(statuses.transactionStatus) &&
    !isFailedAepsStatus(statuses.transactionStatus)
  ) {
    return buildCashProcessingSteps(service, 'ledger');
  }

  return buildCashProcessingSteps(service, 'done');
};

export const logSettlement = (
  tag: string,
  payload: {
    statuses?: AepsSettlementStatuses;
    outcome?: AepsFinalOutcome;
    reason?: string;
    externalRef?: string;
    message?: string;
  },
) => {
  if (!__DEV__) {
    return;
  }
  console.log(`[AEPS Settlement] ${tag}`, {
    externalRef: payload.externalRef,
    outcome: payload.outcome,
    reason: payload.reason,
    message: payload.message,
    statuses: payload.statuses,
  });
};
