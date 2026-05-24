import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { addEquityAdjustment } from '@/lib/equityService';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';
import { currencyPrefix, type Currency } from '@/lib/currency';

export interface AdjustEquityModalProps {
  onEquityChanged: () => void;
}

export function AdjustEquityModal({ onEquityChanged }: AdjustEquityModalProps) {
  const { user } = useAuth();
  const { activeCurrency, setActiveCurrency } = useActiveCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>(activeCurrency);
  const [type, setType] = useState<'deposit' | 'withdrawal'>('deposit');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCurrency(activeCurrency);
    }
  }, [isOpen, activeCurrency]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      await addEquityAdjustment({
        user_id: user.id,
        type,
        amount: parseFloat(amount),
        currency,
      });
      setActiveCurrency(currency);
      setIsOpen(false);
      setAmount('');
      onEquityChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save adjustment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="text-xs font-medium bg-secondary/50 hover:bg-secondary shrink-0"
        onClick={() => setIsOpen(true)}
      >
        <Wallet className="w-4 h-4 mr-2" />
        Adjust Balance
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden border-border/50">
          <div className="p-6 pb-4 bg-card">
            <DialogHeader>
              <DialogTitle className="text-xl">Adjust Equity</DialogTitle>
              <DialogDescription>
                Deposits increase and withdrawals decrease your initial balance only. Trading PnL
                is not changed — it is calculated from your trades. Saved to your account in{' '}
                {currency}.
              </DialogDescription>
            </DialogHeader>
          </div>

          <form onSubmit={handleSubmit} className="p-6 pt-0 flex flex-col gap-6">
            {error && (
              <div className="bg-loss/10 border border-loss/30 text-loss text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="flex bg-secondary/50 p-1 rounded-lg border border-border/50">
              <button
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
                  type === 'deposit'
                    ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setType('deposit')}
              >
                <TrendingUp className={`w-4 h-4 ${type === 'deposit' ? 'text-profit' : ''}`} />
                Deposit
              </button>
              <button
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
                  type === 'withdrawal'
                    ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setType('withdrawal')}
              >
                <TrendingDown className={`w-4 h-4 ${type === 'withdrawal' ? 'text-loss' : ''}`} />
                Withdrawal
              </button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className="text-sm font-medium">
                Amount & Currency
              </Label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    {currencyPrefix(currency)}
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    step="any"
                    placeholder="0.00"
                    className="pl-8 text-lg font-semibold h-12"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="w-[120px]">
                  <Select
                    value={currency}
                    onValueChange={(val) => val && setCurrency(val as Currency)}
                  >
                    <SelectTrigger className="h-12 bg-secondary/30">
                      <SelectValue placeholder="Currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="USC">US Cent</SelectItem>
                      <SelectItem value="IDR">IDR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className={`w-full text-white font-medium ${type === 'deposit' ? 'bg-profit hover:bg-profit/90' : 'bg-loss hover:bg-loss/90'}`}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {loading ? 'Saving...' : `Confirm ${type === 'deposit' ? 'Deposit' : 'Withdrawal'}`}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
