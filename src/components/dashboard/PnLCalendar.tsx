import { Fragment } from 'react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addDays,
  parseISO,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Trade, EquityAdjustment } from '@/lib/database.types';
import { getEquityAtStartOfDay, calculateDailyReturnPercent } from '@/lib/equityService';
import { convertTradePnL, formatCurrency } from '@/lib/currency';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';

export interface PnLCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  currentMonthDate: Date;
  onMonthChange: (date: Date) => void;
  trades: Trade[];
  adjustments: EquityAdjustment[];
}

export function PnLCalendar({
  selectedDate,
  onSelectDate,
  currentMonthDate,
  onMonthChange,
  trades,
  adjustments,
}: PnLCalendarProps) {
  const { activeCurrency } = useActiveCurrency();
  const nextMonth = () => onMonthChange(addMonths(currentMonthDate, 1));
  const prevMonth = () => onMonthChange(subMonths(currentMonthDate, 1));

  const monthStart = startOfMonth(currentMonthDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const rows = [];
  let days = [];
  let day = startDate;

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      const cloneDay = day;
      const tradesOnDay = trades.filter((t) => isSameDay(parseISO(t.trade_date), cloneDay));
      const totalPnlUsd = tradesOnDay.reduce((sum, t) => sum + t.pnl, 0);
      const totalPnl = convertTradePnL(totalPnlUsd, activeCurrency);
      const hasTrades = tradesOnDay.length > 0;
      const isCurrentMonth = isSameMonth(day, monthStart);
      const isSelected = isSameDay(day, selectedDate);

      const equityAtStart = getEquityAtStartOfDay(adjustments, trades, cloneDay, activeCurrency);
      const returnPct = hasTrades ? calculateDailyReturnPercent(totalPnl, equityAtStart) : null;

      const pnlColor = totalPnl > 0 ? 'text-profit' : totalPnl < 0 ? 'text-loss' : 'text-muted-foreground';

      days.push(
        <div
          key={day.toString()}
          onClick={() => isCurrentMonth && onSelectDate(cloneDay)}
          className={`min-h-[62px] sm:min-h-[68px] rounded-md p-1.5 sm:p-2 flex flex-col gap-0.5 border transition-all duration-200 ${
            !isCurrentMonth ? 'opacity-30 cursor-default border-transparent' : 'cursor-pointer hover:border-primary/40 hover:shadow-sm z-10'
          } ${isSelected ? 'border-primary ring-1 ring-primary/20' : 'border-border/40'}`}
          style={{
            backgroundColor: isCurrentMonth && hasTrades
              ? totalPnl > 0
                ? 'color-mix(in oklch, var(--color-profit) 12%, transparent)'
                : 'color-mix(in oklch, var(--color-loss) 12%, transparent)'
              : isCurrentMonth
                ? 'color-mix(in oklch, var(--color-secondary) 40%, transparent)'
                : undefined,
          }}
        >
          <span
            className={`text-xs font-semibold leading-none ${isCurrentMonth ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            {format(day, 'd')}
          </span>

          {isCurrentMonth && hasTrades ? (
            <div className="flex flex-col gap-0 mt-auto min-w-0">
              <span className={`text-[10px] sm:text-xs font-bold leading-tight truncate ${pnlColor}`}>
                {formatCurrency(totalPnl, activeCurrency)}
              </span>
              {returnPct !== null ? (
                <span className={`text-[10px] font-semibold leading-tight ${pnlColor}`}>
                  {returnPct > 0 ? '+' : ''}{returnPct.toFixed(1)}%
                </span>
              ) : (
                <span className="text-[9px] text-muted-foreground font-medium">— %</span>
              )}
            </div>
          ) : isCurrentMonth ? (
            <span className="text-[10px] text-muted-foreground/60 mt-auto">—</span>
          ) : null}
        </div>
      );
      day = addDays(day, 1);
    }
    rows.push(<Fragment key={day.toString()}>{days}</Fragment>);
    days = [];
  }

  return (
    <div className="flex flex-col gap-3 w-full max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          {format(currentMonthDate, 'MMMM yyyy')}
        </h3>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={prevMonth} type="button">
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={nextMonth} type="button">
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {dayNames.map((dayName) => (
          <div
            key={dayName}
            className="text-center text-[10px] sm:text-xs font-medium text-muted-foreground pb-0.5"
          >
            {dayName}
          </div>
        ))}
        {rows}
      </div>
    </div>
  );
}
