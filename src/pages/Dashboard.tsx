import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Wallet, User, LogOut, TrendingUp, TrendingDown, Target, Trophy, Loader2 } from 'lucide-react';
import { EquityChart } from '../components/dashboard/EquityChart';
import { PnLCalendar } from '../components/dashboard/PnLCalendar';
import { AddTradeModal } from '../components/dashboard/AddTradeModal';
import { TradeHistoryList } from '../components/dashboard/TradeHistoryList';
import { useAuth } from '@/contexts/AuthContext';
import { fetchTrades, deleteTrade } from '@/lib/tradeService';
import {
  fetchEquityAdjustments,
  calculateTotalEquity,
  calculateInitialBalance,
  calculateTradingPnL,
} from '@/lib/equityService';
import { CurrentEquityPanel } from '../components/dashboard/CurrentEquityPanel';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';
import { convertTradePnL, formatCurrency } from '@/lib/currency';
import type { Trade, EquityAdjustment } from '@/lib/database.types';

export function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const { activeCurrency } = useActiveCurrency();
  const navigate = useNavigate();
  
  const [isAddTradeOpen, setIsAddTradeOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());
  
  const [trades, setTrades] = useState<Trade[]>([]);
  const [adjustments, setAdjustments] = useState<EquityAdjustment[]>([]);
  const [loading, setLoading] = useState(false);

  const userId = user?.id;

  const loadData = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [tradesData, adjData] = await Promise.all([
        fetchTrades(userId),
        fetchEquityAdjustments(userId),
      ]);
      setTrades(tradesData);
      setAdjustments(adjData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const handleDeleteTrade = async (id: string) => {
    try {
      await deleteTrade(id);
      await loadData();
    } catch (err) {
      console.error('Failed to delete trade:', err);
    }
  };

  // Metrics (initial balance from adjustments; PnL from trades only)
  const initialBalance = calculateInitialBalance(adjustments, activeCurrency);
  const tradingPnL = calculateTradingPnL(trades, activeCurrency);
  const totalEquity = calculateTotalEquity(adjustments, trades, activeCurrency);
  const totalPnL = tradingPnL;
  const winTrades = trades.filter((t) => t.pnl > 0).length;
  const winRate = trades.length > 0 ? ((winTrades / trades.length) * 100).toFixed(1) : '0.0';
  const bestTradeUsd = trades.length > 0 ? Math.max(...trades.map((t) => t.pnl)) : 0;
  const bestTrade = convertTradePnL(bestTradeUsd, activeCurrency);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-12">
      
      {/* Minimal Header */}
      <header className="flex items-center justify-between p-4 px-6 border-b border-border/50 bg-card/80 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3 font-bold text-xl tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <Wallet className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="hidden sm:inline">TradingJourney</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col text-right mr-2">
            <span className="text-sm font-semibold">{profile?.full_name || 'Trader'}</span>
            <span className="text-xs text-muted-foreground">{user?.email}</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center border border-border">
            <User className="w-4 h-4 text-muted-foreground" />
          </div>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={handleSignOut}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
        
        {/* Page Header & Primary Action */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
            <p className="text-muted-foreground text-sm mt-1">Track your trading performance and journal.</p>
          </div>
          <Button 
            onClick={() => setIsAddTradeOpen(true)} 
            size="lg"
            className="w-full sm:w-auto shadow-md bg-profit hover:bg-profit/90 text-white font-semibold"
          >
            <Plus className="mr-2 h-5 w-5" />
            Add New Trade
          </Button>
        </div>

        {/* TOP ROW: Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total PnL</CardTitle>
              {totalPnL >= 0 ? <TrendingUp className="w-4 h-4 text-profit" /> : <TrendingDown className="w-4 h-4 text-loss" />}
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-profit' : 'text-loss'}`}>
                {formatCurrency(totalPnL, activeCurrency)}
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Win Rate</CardTitle>
              <Target className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{winRate}%</div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Trades</CardTitle>
              <Wallet className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{trades.length}</div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Best Trade</CardTitle>
              <Trophy className="w-4 h-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${bestTrade > 0 ? 'text-profit' : 'text-foreground'}`}>
                {bestTrade > 0
                  ? formatCurrency(bestTrade, activeCurrency)
                  : formatCurrency(0, activeCurrency)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Equity + Chart */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-4">
            <CurrentEquityPanel
              initialBalance={initialBalance}
              tradingPnL={tradingPnL}
              totalEquity={totalEquity}
              onEquityChanged={loadData}
            />
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <EquityChart adjustments={adjustments} trades={trades} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-base font-semibold">PnL Calendar</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Daily PnL and return % in {activeCurrency} (1 USD = 100 USC = 17,500 IDR)
            </p>
          </CardHeader>
          <CardContent className="pb-4 pt-0">
            <PnLCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              currentMonthDate={currentMonthDate}
              onMonthChange={setCurrentMonthDate}
              trades={trades}
              adjustments={adjustments}
            />
          </CardContent>
        </Card>

        {/* BOTTOM ROW: Trade History Details */}
        <div className="mt-4">
          <TradeHistoryList 
            selectedDate={selectedDate} 
            trades={trades} 
            onDeleteTrade={handleDeleteTrade}
          />
        </div>

      </main>

      <AddTradeModal 
        isOpen={isAddTradeOpen} 
        onClose={() => setIsAddTradeOpen(false)} 
        onTradeAdded={loadData}
      />
    </div>
  );
}
