/**
 * Money is handled as integer minor units (paise) - never floating point.
 * Prices from the API are exact decimal strings such as "1499.00".
 */
export function toMinorUnits(amount: string): number {
  const [whole = '0', frac = ''] = amount.trim().split('.');
  return Number(whole) * 100 + Number((frac + '00').slice(0, 2));
}

export function multiplyPrice(unitPrice: string, quantity: number): number {
  return toMinorUnits(unitPrice) * quantity;
}

export function formatMinorUnits(minor: number, currency = 'INR', locale = 'en-IN'): string {
  const hasFraction = minor % 100 !== 0;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}
