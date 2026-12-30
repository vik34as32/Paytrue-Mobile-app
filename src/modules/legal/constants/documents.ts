import { privacyPolicy } from '@/data/privacyPolicy';
import { refundPolicy } from '@/data/refundPolicy';
import { termsConditions } from '@/data/termsConditions';
import type { PolicyDocument } from '@/modules/legal/types/policy.types';

export const POLICY_DOCUMENTS: PolicyDocument[] = [
  privacyPolicy,
  refundPolicy,
  termsConditions,
];

export const getPolicyById = (
  id: PolicyDocument['id'],
): PolicyDocument | undefined =>
  POLICY_DOCUMENTS.find(doc => doc.id === id);

export type PolicyRouteName =
  | 'PrivacyPolicy'
  | 'RefundPolicy'
  | 'TermsConditions';

export const POLICY_ROUTE_MAP: Record<PolicyRouteName, PolicyDocument['id']> = {
  PrivacyPolicy: 'privacy',
  RefundPolicy: 'refund',
  TermsConditions: 'terms',
};
