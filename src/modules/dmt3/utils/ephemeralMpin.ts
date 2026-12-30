/** In-memory MPIN for the current payout only. Never AsyncStorage / never logged. */
let payoutMpin = '';

export const setDmt3PayoutMpin = (mpin: string): void => {
  payoutMpin = /^\d{4}$/.test(mpin) ? mpin : '';
};

export const takeDmt3PayoutMpin = (): string => {
  const value = payoutMpin;
  payoutMpin = '';
  return value;
};

export const clearDmt3PayoutMpin = (): void => {
  payoutMpin = '';
};
