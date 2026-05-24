import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { EquityAdjustment } from '@/lib/database.types';
import { buildEquityCurve } from '@/lib/equityService';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';
import { formatCurrencyPlain } from '@/lib/currency';

export interface EquityChartProps {
  adjustments: EquityAdjustment[];
  trades: { pnl: number; trade_date: string }[];
}

export function EquityChart({ adjustments, trades }: EquityChartProps) {
  const { activeCurrency } = useActiveCurrency();
  const chartData = buildEquityCurve(adjustments, trades, activeCurrency);

  if (chartData.length === 0) {
    return (
      <div className="w-full h-[220px] mt-4 flex items-center justify-center text-muted-foreground text-sm">
        Add a deposit and some trades to see your equity curve.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '220px', marginTop: '16px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-profit)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--color-profit)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
            dy={10}
          />
          <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--foreground))',
            }}
            itemStyle={{ color: 'var(--color-profit)' }}
            formatter={(value: unknown) => [
              formatCurrencyPlain(Number(value), activeCurrency),
              `Equity (${activeCurrency})`,
            ]}
            labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
          />
          <Area
            type="monotone"
            dataKey="equity"
            stroke="var(--color-profit)"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorEquity)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
