export type LedgerTxnStatus = 'SUCCESS' | 'PENDING' | 'FAILED' | string;

export interface LedgerInfoRowData {
  id: string;
  icon: string;
  label: string;
  value: string;
  copyable?: boolean;
  emphasize?: boolean;
  valueColor?: string;
}

export interface LedgerTimelineStep {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  icon: string;
  state: 'done' | 'active' | 'upcoming';
}

export interface LedgerSettlementRow {
  id: string;
  label: string;
  value: string;
  highlight?: boolean;
  muted?: boolean;
}
