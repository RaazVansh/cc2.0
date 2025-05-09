'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Currency } from '@/lib/types';
import { getCurrencies as fetchCurrencies } from '@/lib/frankfurter';

interface UseCurrenciesReturn {
  currencies: Currency[];
  loading: boolean;
  error: Error | null;
  getCurrencyName: (code: string) => string | undefined;
}

let cachedCurrencies: Currency[] | null = null;

export function useCurrencies(): UseCurrenciesReturn {
  const [currencies, setCurrencies] = useState<Currency[]>(cachedCurrencies || []);
  const [loading, setLoading] = useState<boolean>(!cachedCurrencies);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (cachedCurrencies) {
      setCurrencies(cachedCurrencies);
      setLoading(false);
      return;
    }

    async function loadCurrencies() {
      try {
        setLoading(true);
        const currenciesData = await fetchCurrencies();
        const currencyArray = Object.entries(currenciesData).map(([code, name]) => ({ code, name }));
        cachedCurrencies = currencyArray;
        setCurrencies(currencyArray);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load currencies'));
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadCurrencies();
  }, []);

  const getCurrencyName = useCallback((code: string): string | undefined => {
    const currency = currencies.find(c => c.code === code);
    return currency?.name;
  }, [currencies]);

  return { currencies, loading, error, getCurrencyName };
}
