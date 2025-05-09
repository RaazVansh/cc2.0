// @ts-nocheck
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Currency } from '@/lib/types';
import { getCurrencies as fetchCurrencies } from '@/lib/frankfurter';
import { staticCurrencyData } from '@/lib/currency-data';

interface UseCurrenciesReturn {
  currencies: Currency[];
  loading: boolean;
  error: Error | null;
  getCurrencyName: (code: string) => string | undefined;
  getCurrencyDetails: (code: string) => Currency | undefined;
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
        const frankfurterCurrenciesMap = await fetchCurrencies(); // { USD: "US Dollar", EUR: "Euro" }
        
        const processedCurrencies: Currency[] = Object.entries(frankfurterCurrenciesMap)
          .map(([code, frankfurterName]) => {
            const staticData = staticCurrencyData.find(c => c.code === code);
            return {
              code,
              name: staticData?.name || frankfurterName, // Prefer name from static data if available
              symbol: staticData?.symbol, // Symbol from static data
            };
          })
          .sort((a, b) => a.code.localeCompare(b.code)); // Sort for consistent order

        cachedCurrencies = processedCurrencies;
        setCurrencies(processedCurrencies);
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

  const getCurrencyDetails = useCallback((code: string): Currency | undefined => {
    return currencies.find(c => c.code === code);
  }, [currencies]);

  return { currencies, loading, error, getCurrencyName, getCurrencyDetails };
}
