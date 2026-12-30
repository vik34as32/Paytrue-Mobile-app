import type { Dmt3TransactionItem } from '@/modules/dmt3/types';
import { mapDmt3TransactionsPage } from '@/modules/dmt3/utils/mappers';

/** Map a getTransaction / enquiry payload into a ledger item when possible. */
export const mapSingleDmt3Transaction = (
  payload: unknown,
): Dmt3TransactionItem | null => {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const root = payload as Record<string, unknown>;
  const nested =
    root.data && typeof root.data === 'object' && !Array.isArray(root.data)
      ? (root.data as Record<string, unknown>)
      : root;

  const page = mapDmt3TransactionsPage(
    {
      data: [nested],
    },
    1,
    1,
  );

  return page.items[0] ?? null;
};
