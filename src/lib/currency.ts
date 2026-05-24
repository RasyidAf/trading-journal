export type Currency = 'USD' | 'USC' | 'IDR';

/** Units of this currency per 1 USD (1 USD = 100 USC = 17,500 IDR). */
export const UNITS_PER_USD: Record<Currency, number> = {
  USD: 1,
  USC: 100,
  IDR: 17_500,
};

export const CONVERSION_LABEL = '1 USD = 100 USC = 17,500 IDR';

/** Trade PnL values in the database are stored in USD. */
export const TRADE_PNL_CURRENCY: Currency = 'USD';

export const CURRENCIES: Currency[] = ['USD', 'USC', 'IDR'];

export function toUsd(amount: number, from: Currency): number {
  return amount / UNITS_PER_USD[from];
}

export function fromUsd(amountUsd: number, to: Currency): number {
  return amountUsd * UNITS_PER_USD[to];
}

export function convert(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  return fromUsd(toUsd(amount, from), to);
}

export function convertTradePnL(pnlUsd: number, to: Currency): number {
  return convert(pnlUsd, TRADE_PNL_CURRENCY, to);
}

export function formatCurrency(amount: number, currency: Currency): string {
  const abs = Math.abs(amount);
  const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';

  if (currency === 'IDR') {
    return `${sign}Rp${abs.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  }

  return `${sign}$${abs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCurrencyPlain(amount: number, currency: Currency): string {
  return formatCurrency(amount, currency).replace(/^\+/, '');
}

export function currencyPrefix(currency: Currency): string {
  return currency === 'IDR' ? 'Rp' : '$';
}
