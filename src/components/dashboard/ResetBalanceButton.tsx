import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RotateCcw, Loader2 } from 'lucide-react';
import { resetInitialBalance } from '@/lib/equityService';
import { useAuth } from '@/contexts/AuthContext';

export interface ResetBalanceButtonProps {
  onReset: () => void;
}

export function ResetBalanceButton({ onReset }: ResetBalanceButtonProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      await resetInitialBalance(user.id);
      setIsOpen(false);
      onReset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset balance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="text-xs font-medium border-destructive/40 text-destructive hover:bg-destructive/10 shrink-0"
        onClick={() => setIsOpen(true)}
      >
        <RotateCcw className="w-4 h-4 mr-2" />
        Reset Balance
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[420px] border-border/50">
          <DialogHeader>
            <DialogTitle>Reset initial balance?</DialogTitle>
            <DialogDescription>
              This deletes all deposits and withdrawals from the database. Your trade history and
              trading PnL are not removed. Use this to start tracking capital from zero again.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="bg-loss/10 border border-loss/30 text-loss text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="outline" onClick={() => setIsOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReset} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {loading ? 'Resetting...' : 'Reset balance'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
