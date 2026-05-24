import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { addTrade } from '@/lib/tradeService';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';
import {
  calculateTradePnL,
  defaultLotModeForCurrency,
  getEffectiveLotSize,
  type TradeLotMode,
} from '@/lib/tradePnL';
import { formatCurrency } from '@/lib/currency';
import { convertTradePnL } from '@/lib/currency';
import { parseLocaleNumber, isValidNumber } from '@/lib/parseNumber';

export interface AddTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTradeAdded: () => void;
}

export function AddTradeModal({ isOpen, onClose, onTradeAdded }: AddTradeModalProps) {
  const { user } = useAuth();
  const { activeCurrency } = useActiveCurrency();
  const [isAutoTime, setIsAutoTime] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getLocalDatetimeString = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const [formData, setFormData] = useState({
    date: getLocalDatetimeString(),
    pair: 'XAUUSD',
    type: 'Buy' as 'Buy' | 'Sell',
    lotMode: 'standard' as TradeLotMode,
    lot: '',
    entryPrice: '',
    exitPrice: '',
    notes: '',
  });

  useEffect(() => {
    if (isOpen) {
      setFormData((prev) => ({
        ...prev,
        lotMode: defaultLotModeForCurrency(activeCurrency),
      }));
    }
  }, [isOpen, activeCurrency]);

  useEffect(() => {
    let interval: ReturnType<typeof setTimeout>;
    if (isAutoTime && isOpen) {
      interval = setInterval(() => {
        setFormData((prev) => ({ ...prev, date: getLocalDatetimeString() }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isAutoTime, isOpen]);

  const previewPnL = useMemo(() => {
    const lot = parseLocaleNumber(formData.lot);
    const entryPrice = parseLocaleNumber(formData.entryPrice);
    const exitPrice = parseLocaleNumber(formData.exitPrice);
    if (!Number.isFinite(lot) || !Number.isFinite(entryPrice) || !Number.isFinite(exitPrice)) {
      return null;
    }
    return calculateTradePnL({
      pair: formData.pair,
      type: formData.type,
      lot,
      entryPrice,
      exitPrice,
      lotMode: formData.lotMode,
    });
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (value: string | null) => {
    if (value) setFormData({ ...formData, pair: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      if (
        !isValidNumber(formData.lot) ||
        !isValidNumber(formData.entryPrice) ||
        !isValidNumber(formData.exitPrice)
      ) {
        setError('Please enter valid numbers. Use 0.15 or 0,15 for decimals.');
        setLoading(false);
        return;
      }

      const entryPrice = parseLocaleNumber(formData.entryPrice);
      const exitPrice = parseLocaleNumber(formData.exitPrice);
      const lot = parseLocaleNumber(formData.lot);

      const pnl = calculateTradePnL({
        pair: formData.pair,
        type: formData.type,
        lot,
        entryPrice,
        exitPrice,
        lotMode: formData.lotMode,
      });

      await addTrade({
        user_id: user.id,
        pair: formData.pair,
        type: formData.type,
        lot,
        entry_price: entryPrice,
        exit_price: exitPrice,
        pnl,
        lot_mode: formData.lotMode,
        notes: formData.notes,
        trade_date: new Date(formData.date).toISOString(),
      });

      onTradeAdded();
      onClose();
      setFormData({
        date: getLocalDatetimeString(),
        pair: 'XAUUSD',
        type: 'Buy',
        lotMode: defaultLotModeForCurrency(activeCurrency),
        lot: '',
        entryPrice: '',
        exitPrice: '',
        notes: '',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save trade';
      // #region agent log
      fetch('http://127.0.0.1:7603/ingest/5d5ca20c-1b56-4369-a521-50bf92a704b8',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'3ddc2e'},body:JSON.stringify({sessionId:'3ddc2e',location:'AddTradeModal.tsx:submit:error',message:'save trade failed',data:{error:msg},timestamp:Date.now(),hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const effectiveLot =
    formData.lot && isValidNumber(formData.lot)
      ? getEffectiveLotSize(parseLocaleNumber(formData.lot), formData.lotMode)
      : null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Trade</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 py-4">
          {error && (
            <div className="bg-loss/10 border border-loss/30 text-loss text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <Label>Date & Time</Label>
              <div className="flex bg-secondary border border-border rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsAutoTime(true)}
                  className={`px-3 py-1 text-xs font-medium transition-colors ${isAutoTime ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary/80'}`}
                >
                  Auto
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoTime(false)}
                  className={`px-3 py-1 text-xs font-medium transition-colors ${!isAutoTime ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary/80'}`}
                >
                  Manual
                </button>
              </div>
            </div>
            <Input
              type="datetime-local"
              name="date"
              value={formData.date}
              onChange={handleChange}
              disabled={isAutoTime}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Pair / Asset</Label>
            <Select value={formData.pair} onValueChange={handleSelectChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select pair" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="XAUUSD">XAUUSD</SelectItem>
                <SelectItem value="EURUSD">EURUSD</SelectItem>
                <SelectItem value="GBPUSD">GBPUSD</SelectItem>
                <SelectItem value="USDJPY">USDJPY</SelectItem>
                <SelectItem value="AUDUSD">AUDUSD</SelectItem>
                <SelectItem value="USDCAD">USDCAD</SelectItem>
                <SelectItem value="EURJPY">EURJPY</SelectItem>
                <SelectItem value="GBPJPY">GBPJPY</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Lot sizing</Label>
            <p className="text-[11px] text-muted-foreground leading-snug">
              Standard for USD & IDR accounts. Cents uses lots 100× smaller (0.01 cents = 0.0001
              standard).
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={formData.lotMode === 'standard' ? 'default' : 'outline'}
                onClick={() => setFormData({ ...formData, lotMode: 'standard' })}
                className="flex-1"
              >
                Standard
              </Button>
              <Button
                type="button"
                variant={formData.lotMode === 'cents' ? 'default' : 'outline'}
                onClick={() => setFormData({ ...formData, lotMode: 'cents' })}
                className="flex-1"
              >
                Cents
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Lot Size ({formData.lotMode === 'cents' ? 'cents' : 'standard'})</Label>
            <Input
              type="number"
              step={formData.lotMode === 'cents' ? '0.01' : '0.01'}
              name="lot"
              placeholder={formData.lotMode === 'cents' ? '0.01' : '0.10'}
              value={formData.lot}
              onChange={handleChange}
              required
            />
            {effectiveLot !== null && formData.lotMode === 'cents' && (
              <p className="text-[11px] text-muted-foreground">
                Effective standard lot: {effectiveLot.toFixed(4)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label>Position Type</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={formData.type === 'Buy' ? 'default' : 'outline'}
                onClick={() => setFormData({ ...formData, type: 'Buy' })}
                className={`flex-1 ${formData.type === 'Buy' ? 'bg-profit hover:bg-profit/90 text-white' : ''}`}
              >
                Buy (Long)
              </Button>
              <Button
                type="button"
                variant={formData.type === 'Sell' ? 'destructive' : 'outline'}
                onClick={() => setFormData({ ...formData, type: 'Sell' })}
                className={`flex-1 ${formData.type === 'Sell' ? 'bg-loss hover:bg-loss/90 text-white' : ''}`}
              >
                Sell (Short)
              </Button>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col gap-2 flex-1">
              <Label>Entry Price</Label>
              <Input
                type="number"
                step="0.00001"
                name="entryPrice"
                placeholder="0.00"
                value={formData.entryPrice}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <Label>Exit Price</Label>
              <Input
                type="number"
                step="0.00001"
                name="exitPrice"
                placeholder="0.00"
                value={formData.exitPrice}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {previewPnL !== null && (
            <div className="rounded-lg border border-border/50 bg-secondary/20 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Estimated PnL: </span>
              <span className={previewPnL >= 0 ? 'text-profit font-semibold' : 'text-loss font-semibold'}>
                {formatCurrency(convertTradePnL(previewPnL, activeCurrency), activeCurrency)}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label>Notes (Optional)</Label>
            <Textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Reason for entry, analysis, psychology..."
              className="resize-none h-24"
            />
          </div>

          <Button type="submit" className="w-full mt-2" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {loading ? 'Saving...' : 'Save Trade'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
