import { formatMinorUnits, multiplyPrice, toMinorUnits } from '../src/utils/money';
import { formatCurrency } from '../src/utils/formatCurrency';
import { getAvailability, canBook } from '../src/utils/availability';
import { makeEvent } from './fixtures';

describe('money (integer minor units, never floats)', () => {
  it('parses decimal strings exactly', () => {
    expect(toMinorUnits('19.99')).toBe(1999);
    expect(toMinorUnits('0.10')).toBe(10);
    expect(toMinorUnits('1500')).toBe(150000);
    expect(toMinorUnits('7.5')).toBe(750);
  });

  it('multiplies without floating point drift', () => {
    expect(0.1 * 3).not.toBe(0.3); // the floating point bug we avoid
    expect(multiplyPrice('0.10', 3)).toBe(30);
    expect(multiplyPrice('19.99', 3)).toBe(5997);
    expect(formatMinorUnits(5997)).toBe('₹59.97');
  });

  it('formats whole rupees without decimals and keeps paise when present', () => {
    expect(formatCurrency('1499.00')).toBe('₹1,499');
    expect(formatCurrency('1499.50')).toBe('₹1,499.50');
  });
});

describe('availability state', () => {
  it('detects sold out, started, low stock and normal', () => {
    expect(getAvailability(makeEvent({ availableSeats: 0 }))).toBe('SOLD_OUT');
    expect(getAvailability(makeEvent({ hasStarted: true }))).toBe('ENDED');
    expect(getAvailability(makeEvent({ totalSeats: 100, availableSeats: 8 }))).toBe('LIVE');
    expect(getAvailability(makeEvent({ totalSeats: 100, availableSeats: 60 }))).toBe('UPCOMING');
  });
  it('only allows booking when not sold out and not started', () => {
    expect(canBook(makeEvent())).toBe(true);
    expect(canBook(makeEvent({ availableSeats: 0 }))).toBe(false);
    expect(canBook(makeEvent({ hasStarted: true }))).toBe(false);
  });
});
