export type TradeLotMode = 'standard' | 'cents';

/** Standard lot for USD/IDR; cents lot is 100× smaller (0.01 cents = 0.0001 standard). */
export const CENTS_TO_STANDARD_LOT_RATIO = 0.01;

export function getContractMultiplier(pair: string): number {
  return pair.toUpperCase().includes('XAU') ? 100 : 100_000;
}

export function getEffectiveLotSize(lot: number, lotMode: TradeLotMode): number {
  return lotMode === 'cents' ? lot * CENTS_TO_STANDARD_LOT_RATIO : lot;
}

export function calculateTradePnL(params: {
  pair: string;
  type: 'Buy' | 'Sell';
  lot: number;
  entryPrice: number;
  exitPrice: number;
  lotMode: TradeLotMode;
}): number {
  const { pair, type, lot, entryPrice, exitPrice, lotMode } = params;
  const priceDiff = type === 'Buy' ? exitPrice - entryPrice : entryPrice - exitPrice;
  const effectiveLot = getEffectiveLotSize(lot, lotMode);
  const raw = priceDiff * effectiveLot * getContractMultiplier(pair);
  return Math.round(raw * 100) / 100;
}

export function lotModeLabel(mode: TradeLotMode): string {
  return mode === 'cents' ? 'Cents' : 'Standard';
}

export function defaultLotModeForCurrency(currency: 'USD' | 'USC' | 'IDR'): TradeLotMode {
  return currency === 'USC' ? 'cents' : 'standard';
}
