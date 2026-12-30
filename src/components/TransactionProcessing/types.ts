export type TransactionProcessingService =
  | 'DMT'
  | 'CASH_WITHDRAWAL'
  | 'CASH_DEPOSIT'
  | 'BALANCE_ENQUIRY'
  | 'MINI_STATEMENT';

export type TransactionProcessingPhase =
  | 'processing'
  | 'success'
  | 'failed';

export type MoneyFlowVariant =
  | 'transfer'
  | 'withdraw'
  | 'deposit'
  | 'sync'
  | 'document';

export interface MoneyFlowEndpoint {
  label: string;
  icon: string;
  kind: 'paytrue' | 'bank' | 'retailer' | 'wallet';
}

export interface ServiceProcessingConfig {
  flowLabel: string;
  flowHint?: string;
  variant: MoneyFlowVariant;
  left: MoneyFlowEndpoint;
  right: MoneyFlowEndpoint;
  statusMessages: string[];
}

export interface TransactionProcessingStep {
  id: string;
  title: string;
  status: 'pending' | 'active' | 'done' | 'failed';
}

export interface TransactionProcessingProps {
  service: TransactionProcessingService;
  title?: string;
  subtitle?: string;
  phase?: TransactionProcessingPhase;
  /** Optional live status from the caller (shown under rotating messages). */
  statusHint?: string;
  /** Optional settlement timeline (AEPS cash deposit / withdrawal). */
  steps?: TransactionProcessingStep[];
  errorMessage?: string;
  onRetry?: () => void;
  onHome?: () => void;
  /** Called ~2s after success phase is shown — navigate to receipt. */
  onSuccessComplete?: () => void;
}
