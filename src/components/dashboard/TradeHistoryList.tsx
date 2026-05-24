import { format, isSameDay, parseISO } from 'date-fns';
import { History, AlignLeft, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Trade } from '@/lib/database.types';
import { convertTradePnL, formatCurrency } from '@/lib/currency';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';
import { lotModeLabel } from '@/lib/tradePnL';

export interface TradeHistoryListProps {
  selectedDate: Date;
  trades: Trade[];
  onDeleteTrade?: (id: string) => void;
}

export function TradeHistoryList({ selectedDate, trades, onDeleteTrade }: TradeHistoryListProps) {
  const { activeCurrency } = useActiveCurrency();
  const selectedTrades = trades.filter((t) => isSameDay(parseISO(t.trade_date), selectedDate));
  const dailyNetProfitUsd = selectedTrades.reduce((sum, t) => sum + t.pnl, 0);
  const dailyNetProfit = convertTradePnL(dailyNetProfitUsd, activeCurrency);
  const hasTrades = selectedTrades.length > 0;

  return (
    <Card className="border-border/50 shadow-sm w-full">
      <CardHeader className="pb-4 border-b border-border/50 bg-secondary/10">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-muted-foreground" />
            <CardTitle className="text-lg font-semibold">Daily Trade Details</CardTitle>
          </div>
          <span className="sm:ml-auto text-sm font-medium text-muted-foreground">
            {format(selectedDate, 'MMMM d, yyyy')}
          </span>
        </div>

        {hasTrades && (
          <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-lg border border-border/50 bg-card px-4 py-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Daily Net Profit
              </p>
              <p
                className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                  dailyNetProfit >= 0 ? 'text-profit' : 'text-loss'
                }`}
              >
                {formatCurrency(dailyNetProfit, activeCurrency)}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              {selectedTrades.length} trade{selectedTrades.length !== 1 ? 's' : ''} · amounts in{' '}
              {activeCurrency}
            </p>
          </div>
        )}
      </CardHeader>
      <CardContent className="p-0">
        {!hasTrades ? (
          <div className="p-12 text-center text-muted-foreground">
            <div className="mx-auto w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center mb-3 border border-border/50">
              <History className="w-6 h-6 opacity-50" />
            </div>
            <p className="font-medium">No trades recorded on this date.</p>
            <p className="text-sm mt-1 opacity-70">Select another date from the calendar or add a new trade.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {selectedTrades.map((trade) => (
              <div
                key={trade.id}
                className="p-4 sm:p-6 hover:bg-secondary/10 transition-colors flex flex-col gap-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-10 rounded-full ${trade.type.toLowerCase() === 'buy' ? 'bg-profit' : 'bg-loss'}`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-lg">{trade.pair}</h4>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            trade.type.toLowerCase() === 'buy'
                              ? 'bg-profit/10 text-profit'
                              : 'bg-loss/10 text-loss'
                          }`}
                        >
                          {trade.type.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                          {lotModeLabel(trade.lot_mode ?? 'standard')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {format(parseISO(trade.trade_date), 'HH:mm')} WIB • {trade.lot} lot (
                        {trade.lot_mode ?? 'standard'})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="text-right">
                      <p
                        className={`text-xl font-bold tracking-tight ${trade.pnl > 0 ? 'text-profit' : 'text-loss'}`}
                      >
                        {formatCurrency(convertTradePnL(trade.pnl, activeCurrency), activeCurrency)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 font-medium">Net PnL</p>
                    </div>
                    {onDeleteTrade && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => onDeleteTrade(trade.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2">
                  <div className="col-span-1 md:col-span-1 flex flex-col justify-center gap-3 bg-secondary/20 p-3 rounded-lg border border-border/50">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-0.5">
                        Entry Price
                      </p>
                      <p className="font-medium text-sm">{trade.entry_price}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-0.5">
                        Exit Price
                      </p>
                      <p className="font-medium text-sm">{trade.exit_price}</p>
                    </div>
                  </div>

                  <div className="col-span-1 md:col-span-3 bg-secondary/20 p-3 rounded-lg border border-border/50 flex flex-col">
                    <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                      <AlignLeft className="w-3.5 h-3.5" />
                      <p className="text-[10px] uppercase font-bold tracking-wider">Reason Entry / Notes</p>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {trade.notes || 'No notes provided for this trade.'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
