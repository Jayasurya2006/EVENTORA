import { formatMinorUnits, toMinorUnits } from './money';

/** Formats an API decimal string ("1499.00") as currency ("₹1,499"). */
export function formatCurrency(amount: string): string {
  return formatMinorUnits(toMinorUnits(amount));
}

export function formatFree(amount: string): string {
  return toMinorUnits(amount) === 0 ? 'Free' : formatCurrency(amount);
}
