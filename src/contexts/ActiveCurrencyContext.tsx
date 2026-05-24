import { createContext, useContext, useEffect, useState } from 'react';
import type { Currency } from '@/lib/currency';

const STORAGE_KEY = 'trading_journey_active_currency';

interface ActiveCurrencyContextType {
  activeCurrency: Currency;
  setActiveCurrency: (currency: Currency) => void;
}

const ActiveCurrencyContext = createContext<ActiveCurrencyContextType | undefined>(undefined);

function readStoredCurrency(): Currency {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'USD' || stored === 'USC' || stored === 'IDR') return stored;
  } catch {
    /* ignore */
  }
  return 'USD';
}

export function ActiveCurrencyProvider({ children }: { children: React.ReactNode }) {
  const [activeCurrency, setActiveCurrencyState] = useState<Currency>(readStoredCurrency);

  const setActiveCurrency = (currency: Currency) => {
    setActiveCurrencyState(currency);
    try {
      localStorage.setItem(STORAGE_KEY, currency);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    setActiveCurrencyState(readStoredCurrency());
  }, []);

  return (
    <ActiveCurrencyContext.Provider value={{ activeCurrency, setActiveCurrency }}>
      {children}
    </ActiveCurrencyContext.Provider>
  );
}

export function useActiveCurrency() {
  const ctx = useContext(ActiveCurrencyContext);
  if (!ctx) {
    throw new Error('useActiveCurrency must be used within ActiveCurrencyProvider');
  }
  return ctx;
}
