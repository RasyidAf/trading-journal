import { Button } from '@/components/ui/button';
import { useActiveCurrency } from '@/contexts/ActiveCurrencyContext';
import { CURRENCIES, CONVERSION_LABEL, type Currency } from '@/lib/currency';

export function CurrencySwitcher() {
  const { activeCurrency, setActiveCurrency } = useActiveCurrency();

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-muted-foreground">Display currency</p>
      <div className="flex flex-wrap gap-2">
        {CURRENCIES.map((currency) => (
          <Button
            key={currency}
            type="button"
            size="sm"
            variant={activeCurrency === currency ? 'default' : 'outline'}
            className={
              activeCurrency === currency
                ? 'font-semibold min-w-[4rem]'
                : 'min-w-[4rem] bg-secondary/30'
            }
            onClick={() => setActiveCurrency(currency as Currency)}
          >
            {currency}
          </Button>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">{CONVERSION_LABEL}</p>
    </div>
  );
}
