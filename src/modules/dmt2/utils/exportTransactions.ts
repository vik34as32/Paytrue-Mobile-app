import { Share } from 'react-native';
import type { Dmt2TransactionItem as DmtTransactionItem } from '@/modules/dmt2/types';
import { formatINR } from '@/utils/currency';

const csvEscape = (value: unknown): string => {
  const text = value == null ? '' : String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

const headers = [
  'Date',
  'Reference',
  'Status',
  'Sender',
  'Sender Mobile',
  'Beneficiary',
  'Account',
  'IFSC',
  'Mode',
  'Amount',
  'Charges',
  'Debit',
  'Bank Ref',
  'Provider Message',
  'Remarks',
];

const rowValues = (item: DmtTransactionItem): string[] => [
  item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : '',
  item.reference,
  item.status,
  item.senderName,
  item.senderMobile,
  item.beneficiaryName,
  item.beneficiaryAccount,
  item.ifsc,
  item.transferMode,
  String(item.amount),
  String(item.charges),
  String(item.debitAmount),
  item.bankRef || item.transactionId,
  item.providerMessage || item.providerStatus,
  item.remarks,
];

export const buildTransactionsCsv = (items: DmtTransactionItem[]): string => {
  const lines = [
    headers.join(','),
    ...items.map(item => rowValues(item).map(csvEscape).join(',')),
  ];
  return `\uFEFF${lines.join('\n')}`;
};

export const buildTransactionsTextReport = (
  items: DmtTransactionItem[],
  title = 'PayTrue DMT Transaction History',
): string => {
  const lines = [
    title,
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    `Total records: ${items.length}`,
    ''.padEnd(48, '-'),
  ];

  items.forEach((item, index) => {
    lines.push(
      `#${index + 1} ${item.status} · ${item.transferMode}`,
      `Date: ${item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : '-'}`,
      `Ref: ${item.reference}`,
      `Sender: ${item.senderName || '-'} (${item.senderMobile || '-'})`,
      `Beneficiary: ${item.beneficiaryName || '-'}`,
      `Account: ${item.beneficiaryAccount || '-'} · IFSC: ${item.ifsc || '-'}`,
      `Amount: ${formatINR(item.amount)} · Charges: ${formatINR(item.charges)} · Debit: ${formatINR(item.debitAmount)}`,
      `Bank Ref: ${item.bankRef || item.transactionId || '-'}`,
      `Message: ${item.providerMessage || item.providerStatus || '-'}`,
      ''.padEnd(48, '-'),
    );
  });

  return lines.join('\n');
};

export type HistoryExportFormat = 'csv' | 'excel' | 'pdf' | 'print';

export const exportTransactions = async (
  items: DmtTransactionItem[],
  format: HistoryExportFormat,
): Promise<void> => {
  if (!items.length) {
    throw new Error('No transactions to export');
  }

  if (format === 'csv' || format === 'excel') {
    const csv = buildTransactionsCsv(items);
    await Share.share({
      title: format === 'excel' ? 'DMT Transactions (Excel)' : 'DMT Transactions (CSV)',
      message: csv,
    });
    return;
  }

  const report = buildTransactionsTextReport(
    items,
    format === 'print'
      ? 'PayTrue DMT Transactions — Print'
      : 'PayTrue DMT Transactions — PDF Report',
  );

  await Share.share({
    title:
      format === 'print'
        ? 'Print DMT Transactions'
        : 'DMT Transactions PDF Report',
    message: report,
  });
};
