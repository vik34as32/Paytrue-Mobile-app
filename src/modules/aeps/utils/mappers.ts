import type { AepsBank, AepsRetailerProfile, AepsTransaction } from '@/modules/aeps/types';
import {
  asRecord,
  pickNumber,
  pickString,
} from '@/modules/aeps/utils/aepsHelpers';
import {
  ledgerItemToTransaction,
  mapAepsLedgerPage,
} from '@/modules/aeps/utils/mapAepsLedger';

export const mapBanks = (payload: unknown): AepsBank[] => {
  const root = asRecord(payload);
  const listCandidate =
    (Array.isArray(payload) && payload) ||
    (Array.isArray(root?.banks) && root?.banks) ||
    (Array.isArray(root?.data) && root?.data) ||
    (Array.isArray(asRecord(root?.data)?.banks) && asRecord(root?.data)?.banks) ||
    (Array.isArray(root?.list) && root?.list) ||
    [];

  const mapped: AepsBank[] = [];
  (listCandidate as unknown[]).forEach((item, index) => {
    const row = asRecord(item);
    if (!row) {
      return;
    }
    const iin = pickString(row, ['iin', 'bankIIN', 'bankIin', 'id', 'code']);
    const name = pickString(row, ['name', 'bankName', 'bank', 'title'], `Bank ${index + 1}`);
    if (!iin && !name) {
      return;
    }
    const shortName =
      pickString(row, ['shortName', 'short', 'alias']) ||
      name
        .split(' ')
        .map(part => part[0])
        .join('')
        .slice(0, 4)
        .toUpperCase();
    mapped.push({
      id: iin || `bank-${index}`,
      name,
      shortName,
      iin: iin || undefined,
    });
  });
  return mapped;
};

export const mapRetailerFromLogin = (
  payload: unknown,
  fallback: AepsRetailerProfile,
): AepsRetailerProfile => {
  const root = asRecord(payload);
  const session =
    asRecord(root?.session) ||
    asRecord(asRecord(root?.data)?.session) ||
    null;
  const nested =
    session ||
    asRecord(root?.retailer) ||
    asRecord(root?.outlet) ||
    asRecord(root?.data) ||
    root;
  return {
    name:
      pickString(nested, [
        'name',
        'outletName',
        'merchantName',
        'fullName',
        'retailerName',
      ]) || fallback.name,
    retailerId:
      pickString(nested, [
        'retailerId',
        'outletId',
        'merchantId',
        'agentId',
      ]) ||
      pickString(session, ['retailerId', 'outletId']) ||
      fallback.retailerId,
    lastLogin: new Date().toLocaleString('en-IN'),
  };
};

export const mapLedgerEntries = (payload: unknown): AepsTransaction[] =>
  mapAepsLedgerPage(payload, 1).items.map(ledgerItemToTransaction);
export const mapMiniStatementRows = (
  payload: unknown,
): Array<{ date: string; narration: string; amount: string; type: string }> => {
  const root = asRecord(payload);
  const nested = asRecord(root?.data) || root;
  const deep = asRecord(nested?.data) || nested;
  const listCandidate =
    (Array.isArray(nested?.miniStatement) && nested?.miniStatement) ||
    (Array.isArray(nested?.mini_statement) && nested?.mini_statement) ||
    (Array.isArray(nested?.statement) && nested?.statement) ||
    (Array.isArray(nested?.transactions) && nested?.transactions) ||
    (Array.isArray(nested?.txnList) && nested?.txnList) ||
    (Array.isArray(nested?.rows) && nested?.rows) ||
    (Array.isArray(deep?.miniStatement) && deep?.miniStatement) ||
    (Array.isArray(deep?.statement) && deep?.statement) ||
    (Array.isArray(root?.miniStatement) && root?.miniStatement) ||
    [];

  return (listCandidate as unknown[])
    .map((item, index) => {
      const row = asRecord(item);
      if (!row) {
        return null;
      }
      const debit = pickNumber(row, ['debit', 'drAmount', 'withdrawal'], NaN);
      const credit = pickNumber(row, ['credit', 'crAmount', 'deposit'], NaN);
      const rawAmount = pickNumber(
        row,
        ['amount', 'txnAmount', 'transactionAmount', 'amt'],
        NaN,
      );
      let type = pickString(row, [
        'type',
        'txnType',
        'txn_type',
        'drcr',
        'drCr',
        'debitCredit',
        'nature',
        'mode',
      ]).toUpperCase();
      if (Number.isFinite(debit) && debit > 0) {
        type = 'DR';
      } else if (Number.isFinite(credit) && credit > 0) {
        type = 'CR';
      } else if (/CR|CREDIT|DEP|CRDT/.test(type)) {
        type = 'CR';
      } else if (/DR|DEBIT|WDL|WITHDRAW|ATM/.test(type)) {
        type = 'DR';
      } else if (Number.isFinite(rawAmount) && rawAmount < 0) {
        type = 'DR';
      }

      const value = Number.isFinite(debit) && debit > 0
        ? debit
        : Number.isFinite(credit) && credit > 0
          ? credit
          : Number.isFinite(rawAmount)
            ? Math.abs(rawAmount)
            : NaN;
      const amount = Number.isFinite(value)
        ? value.toFixed(2)
        : pickString(row, ['amount', 'txnAmount'], '0');

      return {
        date: pickString(
          row,
          ['date', 'txnDate', 'transactionDate', 'txn_date', 'valueDate'],
          `—`,
        ),
        narration: pickString(
          row,
          [
            'narration',
            'particular',
            'particulars',
            'remarks',
            'remark',
            'desc',
            'description',
            'txnDesc',
            'purpose',
          ],
          `Txn ${index + 1}`,
        ),
        amount,
        type,
      };
    })
    .filter((row): row is { date: string; narration: string; amount: string; type: string } =>
      Boolean(row),
    );
};
