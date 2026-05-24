import { describe, it, expect } from 'vitest';
import { calculateTradePnL, getEffectiveLotSize } from './tradePnL';

describe('trade lot modes', () => {
  it('treats 0.01 cents lot as 0.0001 standard lot', () => {
    expect(getEffectiveLotSize(0.01, 'cents')).toBe(0.0001);
    expect(getEffectiveLotSize(0.01, 'standard')).toBe(0.01);
  });

  it('cents pnl is 100x smaller than standard for same displayed lot', () => {
    const params = {
      pair: 'EURUSD',
      type: 'Buy' as const,
      lot: 0.01,
      entryPrice: 1.1,
      exitPrice: 1.11,
    };
    const standard = calculateTradePnL({ ...params, lotMode: 'standard' });
    const cents = calculateTradePnL({ ...params, lotMode: 'cents' });
    expect(cents).toBeCloseTo(standard / 100, 2);
  });

  it('calculates XAU with standard multiplier', () => {
    const pnl = calculateTradePnL({
      pair: 'XAUUSD',
      type: 'Buy',
      lot: 0.1,
      entryPrice: 2000,
      exitPrice: 2010,
      lotMode: 'standard',
    });
    expect(pnl).toBe(100);
  });
});
