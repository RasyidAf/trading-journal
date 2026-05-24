import { supabase } from './supabase';
import type { EquityAdjustment, EquityAdjustmentInsert } from './database.types';
import type { Currency } from './currency';
import { convert, TRADE_PNL_CURRENCY } from './currency';
import { startOfDay, parseISO, isBefore } from 'date-fns';

export async function fetchEquityAdjustments(userId: string): Promise<EquityAdjustment[]> {
  const { data, error } = await supabase
    .from('equity_adjustments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as EquityAdjustment[];
}

export async function addEquityAdjustment(adjustment: EquityAdjustmentInsert): Promise<EquityAdjustment> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from('equity_adjustments') as any)
    .insert(adjustment)
    .select()
    .single();

  if (error) throw error;
  return data as EquityAdjustment;
}

/** Removes all deposits/withdrawals so initial balance returns to zero. Trades are kept. */
export async function resetInitialBalance(userId: string): Promise<void> {
  const { error } = await supabase
    .from('equity_adjustments')
    .delete()
    .eq('user_id', userId);

  if (error) throw error;
}

/** Net deposits & withdrawals only — does not include trade PnL. */
export function calculateInitialBalance(
  adjustments: EquityAdjustment[],
  activeCurrency: Currency
): number {
  let total = 0;

  for (const adj of adjustments) {
    const signed = adj.type === 'deposit' ? adj.amount : -adj.amount;
    total += convert(signed, adj.currency, activeCurrency);
  }

  return total;
}

/** Sum of trade PnL only (stored in USD). */
export function calculateTradingPnL(
  trades: { pnl: number }[],
  activeCurrency: Currency
): number {
  let total = 0;
  for (const trade of trades) {
    total += convert(trade.pnl, TRADE_PNL_CURRENCY, activeCurrency);
  }
  return total;
}

/** Initial balance + trading PnL. */
export function calculateTotalEquity(
  adjustments: EquityAdjustment[],
  trades: { pnl: number }[],
  activeCurrency: Currency
): number {
  return (
    calculateInitialBalance(adjustments, activeCurrency) +
    calculateTradingPnL(trades, activeCurrency)
  );
}

export function getInitialBalanceAtStartOfDay(
  adjustments: EquityAdjustment[],
  day: Date,
  activeCurrency: Currency
): number {
  const dayStart = startOfDay(day);
  let total = 0;

  for (const adj of adjustments) {
    if (isBefore(parseISO(adj.created_at), dayStart)) {
      const signed = adj.type === 'deposit' ? adj.amount : -adj.amount;
      total += convert(signed, adj.currency, activeCurrency);
    }
  }

  return total;
}

export function getTradingPnLBeforeDay(
  trades: { pnl: number; trade_date: string }[],
  day: Date,
  activeCurrency: Currency
): number {
  const dayStart = startOfDay(day);
  let total = 0;

  for (const trade of trades) {
    if (isBefore(parseISO(trade.trade_date), dayStart)) {
      total += convert(trade.pnl, TRADE_PNL_CURRENCY, activeCurrency);
    }
  }

  return total;
}

/** Equity at start of day = initial balance + cumulative trading PnL before that day. */
export function getEquityAtStartOfDay(
  adjustments: EquityAdjustment[],
  trades: { pnl: number; trade_date: string }[],
  day: Date,
  activeCurrency: Currency
): number {
  return (
    getInitialBalanceAtStartOfDay(adjustments, day, activeCurrency) +
    getTradingPnLBeforeDay(trades, day, activeCurrency)
  );
}

export function calculateDailyReturnPercent(
  dailyPnL: number,
  equityAtStartOfDay: number
): number | null {
  if (dailyPnL === 0) return 0;
  const base = Math.abs(equityAtStartOfDay);
  if (base < 0.01) return null;
  return (dailyPnL / base) * 100;
}

export function buildEquityCurve(
  adjustments: EquityAdjustment[],
  trades: { pnl: number; trade_date: string }[],
  activeCurrency: Currency
): { label: string; equity: number; initial: number; pnl: number }[] {
  type Event =
    | { date: string; kind: 'adjustment'; amount: number }
    | { date: string; kind: 'trade'; amount: number };

  const events: Event[] = [];

  for (const adj of adjustments) {
    const signed = adj.type === 'deposit' ? adj.amount : -adj.amount;
    events.push({
      date: adj.created_at,
      kind: 'adjustment',
      amount: convert(signed, adj.currency, activeCurrency),
    });
  }

  for (const trade of trades) {
    events.push({
      date: trade.trade_date,
      kind: 'trade',
      amount: convert(trade.pnl, TRADE_PNL_CURRENCY, activeCurrency),
    });
  }

  events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (events.length === 0) return [];

  const result: { label: string; equity: number; initial: number; pnl: number }[] = [];
  let runningInitial = 0;
  let runningPnL = 0;

  for (const event of events) {
    if (event.kind === 'adjustment') {
      runningInitial += event.amount;
    } else {
      runningPnL += event.amount;
    }

    const d = new Date(event.date);
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    const equity = runningInitial + runningPnL;

    const existing = result.find((r) => r.label === label);
    if (existing) {
      existing.equity = equity;
      existing.initial = runningInitial;
      existing.pnl = runningPnL;
    } else {
      result.push({
        label,
        equity: Math.round(equity * 100) / 100,
        initial: Math.round(runningInitial * 100) / 100,
        pnl: Math.round(runningPnL * 100) / 100,
      });
    }
  }

  return result;
}
