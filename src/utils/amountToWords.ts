const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

const twoDigits = (n: number): string => {
  if (n < 20) {
    return ONES[n];
  }
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return `${TENS[ten]}${one ? ` ${ONES[one]}` : ''}`.trim();
};

const threeDigits = (n: number): string => {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred && rest) {
    return `${ONES[hundred]} Hundred ${twoDigits(rest)}`;
  }
  if (hundred) {
    return `${ONES[hundred]} Hundred`;
  }
  return twoDigits(rest);
};

/** Indian numbering: Rupees … Only */
export const amountToWordsINR = (amount: number): string => {
  const value = Math.floor(Math.abs(amount));
  if (value === 0) {
    return 'Rupees Zero Only';
  }

  const crore = Math.floor(value / 10000000);
  const lakh = Math.floor((value % 10000000) / 100000);
  const thousand = Math.floor((value % 100000) / 1000);
  const hundred = value % 1000;

  const parts: string[] = [];
  if (crore) {
    parts.push(`${threeDigits(crore)} Crore`);
  }
  if (lakh) {
    parts.push(`${threeDigits(lakh)} Lakh`);
  }
  if (thousand) {
    parts.push(`${threeDigits(thousand)} Thousand`);
  }
  if (hundred) {
    parts.push(threeDigits(hundred));
  }

  return `Rupees ${parts.join(' ')} Only`;
};
