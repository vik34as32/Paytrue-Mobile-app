/**
 * Reusable Verify MPIN mutation for DMT / AEPS / UPI ATM / future services.
 * Retries disabled — failed attempts must surface immediately.
 */
export { useVerifyMPIN, useVerifyMpin } from '@/modules/mpin/hooks/useMpin';
