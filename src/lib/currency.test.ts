import { describe, it, expect } from 'vitest';
import { convert, convertTradePnL, toUsd, fromUsd } from './currency';

describe('currency conversion', () => {
  it('converts 1 USD to 100 USC and 17500 IDR', () => {
    expect(convert(1, 'USD', 'USC')).toBe(100);
    expect(convert(1, 'USD', 'IDR')).toBe(17500);
  });

  it('converts USC to IDR via USD', () => {
    expect(convert(100, 'USC', 'IDR')).toBe(17500);
  });

  it('round-trips through USD', () => {
    expect(toUsd(fromUsd(50, 'USC'), 'USC')).toBeCloseTo(50);
  });

  it('converts trade pnl from USD', () => {
    expect(convertTradePnL(10, 'USC')).toBe(1000);
    expect(convertTradePnL(10, 'IDR')).toBe(175000);
  });
});
