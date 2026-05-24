import { Wallet } from 'lucide-react';
import { AdjustEquityModal } from './AdjustEquityModal';
import { ResetBalanceButton } from './ResetBalanceButton';
import { CurrencySwitcher } from './CurrencySwitcher';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';
import { formatCurrency, formatCurrencyPlain } from '@/lib/currency';

export interface CurrentEquityPanelProps {
  initialBalance: number;
  tradingPnL: number;
  totalEquity: number;
  onEquityChanged: () => void;
}

export function CurrentEquityPanel({
  initialBalance,
  tradingPnL,
  totalEquity,
  onEquityChanged,
}: CurrentEquityPanelProps) {
  const { activeCurrency } = useActiveCurrency();

  return (
    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
      <div className="flex-1 space-y-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Current Equity</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Deposits and withdrawals change initial balance only. PnL comes from trades.
          </p>
        </div>

        <div className="rounded-xl border border-primary/30 bg-primary/5 px-5 py-4">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Total ({activeCurrency})
            </span>
          </div>
          <p
            className={`text-3xl sm:text-4xl font-bold tracking-tight ${
              totalEquity >= 0 ? 'text-foreground' : 'text-loss'
            }`}
          >
            {formatCurrencyPlain(totalEquity, activeCurrency)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg border border-border/50 bg-secondary/20 px-4 py-3">
            <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1">
              Initial balance
            </p>
            <p className="text-lg font-bold">{formatCurrencyPlain(initialBalance, activeCurrency)}</p>
            <p className="text-[10px] text-muted-foreground mt-1">Deposits & withdrawals</p>
          </div>
          <div className="rounded-lg border border-border/50 bg-secondary/20 px-4 py-3">
            <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1">
              Trading PnL
            </p>
            <p
              className={`text-lg font-bold ${
                tradingPnL >= 0 ? 'text-profit' : 'text-loss'
              }`}
            >
              {formatCurrency(tradingPnL, activeCurrency)}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">From your trades only</p>
          </div>
        </div>

        <CurrencySwitcher />
      </div>

      <div className="flex flex-col gap-2 shrink-0">
        <AdjustEquityModal onEquityChanged={onEquityChanged} />
        <ResetBalanceButton onReset={onEquityChanged} />
      </div>
    </div>
  );
}
