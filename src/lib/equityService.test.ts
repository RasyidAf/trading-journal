import { describe, it, expect } from 'vitest';
import {
  calculateInitialBalance,
  calculateTradingPnL,
  calculateTotalEquity,
  calculateDailyReturnPercent,
  buildEquityCurve,
} from './equityService';
import type { EquityAdjustment } from './database.types';

describe('balance vs pnl separation', () => {
  const adjustments: EquityAdjustment[] = [
    { id: '1', user_id: 'u', type: 'deposit', amount: 1000, currency: 'USD', created_at: '2025-01-01' },
  ];
  const trades = [{ pnl: 50 }, { pnl: -20 }];

  it('initial balance ignores trades', () => {
    expect(calculateInitialBalance(adjustments, 'USD')).toBe(1000);
  });

  it('trading pnl ignores adjustments', () => {
    expect(calculateTradingPnL(trades, 'USD')).toBe(30);
  });

  it('total equity is initial + trading pnl', () => {
    expect(calculateTotalEquity(adjustments, trades, 'USD')).toBe(1030);
  });
});

describe('calculateDailyReturnPercent', () => {
  it('computes percent against start-of-day equity', () => {
    expect(calculateDailyReturnPercent(100, 10000)).toBe(1);
  });
});

describe('buildEquityCurve', () => {
  it('tracks initial and pnl separately in curve points', () => {
    const adjustments: EquityAdjustment[] = [
      { id: '1', user_id: 'u', type: 'deposit', amount: 100, currency: 'USD', created_at: '2025-01-01T10:00:00Z' },
    ];
    const trades = [{ pnl: 10, trade_date: '2025-01-02T10:00:00Z' }];
    const curve = buildEquityCurve(adjustments, trades, 'USD');
    const last = curve[curve.length - 1];
    expect(last?.initial).toBe(100);
    expect(last?.pnl).toBe(10);
    expect(last?.equity).toBe(110);
  });
});
