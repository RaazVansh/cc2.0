// @ts-nocheck
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Currency } from '@/lib/types';
import { getCurrencies as fetchFrankfurterCurrencies } from '@/lib/frankfurter';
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
        // Fetch from Frankfurter to know which currencies are actively supported by the API
        const frankfurterCurrenciesMap = await fetchFrankfurterCurrencies(); // { USD: "US Dollar", EUR: "Euro" }
        
        const processedCurrencies: Currency[] = staticCurrencyData
          .filter(staticCurrency => frankfurterCurrenciesMap.hasOwnProperty(staticCurrency.code)) // Only include currencies present in Frankfurter
          .map(staticCurrency => {
            // Use name from Frankfurter if static data is missing it, otherwise prefer static name
            const name = staticCurrency.name || frankfurterCurrenciesMap[staticCurrency.code];
            return {
              ...staticCurrency, // code and symbol from static data
              name: name, 
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name)); // Sort by name for better UX

        // Fallback: If some currencies from Frankfurter are not in static list, add them with basic info
        // This ensures we still list what Frankfurter supports even if our static list is incomplete.
        Object.keys(frankfurterCurrenciesMap).forEach(code => {
            if (!processedCurrencies.find(pc => pc.code === code)) {
                processedCurrencies.push({
                    code: code,
                    name: frankfurterCurrenciesMap[code],
                    symbol: code, // Fallback symbol to code if not found
                });
            }
        });
        // Re-sort if we added fallbacks
        processedCurrencies.sort((a,b) => a.name.localeCompare(b.name));


        cachedCurrencies = processedCurrencies;
        setCurrencies(processedCurrencies);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load currencies'));
        console.error(err);
        // Fallback to static data if API fails but static data is available
        if (staticCurrencyData.length > 0 && !cachedCurrencies) {
          const sortedStaticData = [...staticCurrencyData].sort((a,b) => a.name.localeCompare(b.name));
          setCurrencies(sortedStaticData);
          cachedCurrencies = sortedStaticData; // Cache static data as fallback
        }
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
