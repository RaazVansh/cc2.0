'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { CurrencySelector } from './currency-selector';
import { useCurrencies } from '@/hooks/use-currencies';
import { getLatestRates } from '@/lib/frankfurter';
import { ArrowRightLeft, Loader2, AlertTriangle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { FavoriteButton } from '@/components/favorites/favorite-button';

const DEFAULT_FROM_CURRENCY = 'USD';
const DEFAULT_TO_CURRENCY = 'EUR';
const DEFAULT_AMOUNT = '1';

interface CurrencyConverterProps {
  initialAmount?: string | null;
  initialFrom?: string | null;
  initialTo?: string | null;
}

export function CurrencyConverter({ initialAmount, initialFrom, initialTo }: CurrencyConverterProps) {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  
  // Initialize state with props or defaults
  const [amount, setAmount] = useState<string>(initialAmount || DEFAULT_AMOUNT);
  const [fromCurrency, setFromCurrency] = useState<string>(initialFrom || DEFAULT_FROM_CURRENCY);
  const [toCurrency, setToCurrency] = useState<string>(initialTo || DEFAULT_TO_CURRENCY);
  
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleConvert = useCallback(async () => {
    if (!amount || !fromCurrency || !toCurrency) {
      setError('Please fill in all fields.');
      setConvertedAmount(null);
      return;
    }
    if (fromCurrency === toCurrency) {
      setConvertedAmount(parseFloat(amount));
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    setConvertedAmount(null);

    try {
      const data = await getLatestRates(fromCurrency, toCurrency);
      if (data && data.rates && data.rates[toCurrency]) {
        const rate = data.rates[toCurrency];
        setConvertedAmount(parseFloat(amount) * rate);
      } else {
        throw new Error('Could not fetch conversion rate. The API might be temporarily unavailable or the currency pair is not supported.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      toast({
        title: "Conversion Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [amount, fromCurrency, toCurrency, toast]);

  // Effect to update amount if initialAmount prop changes
  useEffect(() => {
    if (initialAmount && initialAmount !== amount) {
      setAmount(initialAmount);
    } else if (!initialAmount && amount !== DEFAULT_AMOUNT) {
      // If prop is removed/null, reset to default if not already default
      setAmount(DEFAULT_AMOUNT);
    }
  }, [initialAmount, amount]);

  // Effect to update fromCurrency if initialFrom prop changes or currencies load
  useEffect(() => {
    if (currencies.length === 0 && !loadingCurrencies) return; // Don't run if currencies not loaded yet, unless loading just finished

    if (initialFrom) {
      if (currencies.find(c => c.code === initialFrom)) {
        if (initialFrom !== fromCurrency) setFromCurrency(initialFrom);
      } else if (currencies.length > 0 && fromCurrency !== DEFAULT_FROM_CURRENCY) {
        // initialFrom is invalid, reset to default
        setFromCurrency(DEFAULT_FROM_CURRENCY);
        toast({ title: "Invalid Currency", description: `From-currency ${initialFrom} is not supported. Reset to ${DEFAULT_FROM_CURRENCY}.`, variant: "default" });
      }
    } else if (currencies.length > 0 && (!fromCurrency || !currencies.find(c => c.code === fromCurrency))) {
      // No initialFrom prop or current fromCurrency is invalid, ensure it's the default
       if (fromCurrency !== DEFAULT_FROM_CURRENCY) setFromCurrency(DEFAULT_FROM_CURRENCY);
    }
  }, [initialFrom, fromCurrency, currencies, loadingCurrencies, toast]);

  // Effect to update toCurrency if initialTo prop changes or currencies load
  useEffect(() => {
     if (currencies.length === 0 && !loadingCurrencies) return;

    if (initialTo) {
      if (currencies.find(c => c.code === initialTo)) {
         if (initialTo !== toCurrency) setToCurrency(initialTo);
      } else if (currencies.length > 0 && toCurrency !== DEFAULT_TO_CURRENCY) {
        // initialTo is invalid, reset to default
        setToCurrency(DEFAULT_TO_CURRENCY);
        toast({ title: "Invalid Currency", description: `To-currency ${initialTo} is not supported. Reset to ${DEFAULT_TO_CURRENCY}.`, variant: "default" });
      }
    } else if (currencies.length > 0 && (!toCurrency || !currencies.find(c => c.code === toCurrency))) {
      // No initialTo prop or current toCurrency is invalid, ensure it's the default
      if (toCurrency !== DEFAULT_TO_CURRENCY) setToCurrency(DEFAULT_TO_CURRENCY);
    }
  }, [initialTo, toCurrency, currencies, loadingCurrencies, toast]);
  

  // Effect to perform conversion when relevant state or currencies list changes.
  useEffect(() => {
    // Ensure currencies are loaded and all values are set before converting
    if (amount && fromCurrency && toCurrency && currencies.length > 0 && !loadingCurrencies) {
      handleConvert();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount, fromCurrency, toCurrency, currencies, loadingCurrencies]); // handleConvert is not in deps to avoid loops

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setConvertedAmount(null); 
    // Conversion will be triggered by the useEffect above
  };

  if (loadingCurrencies) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Currency Converter</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p className="ml-2">Loading currencies...</p>
        </CardContent>
      </Card>
    );
  }

  if (errorCurrencies) {
     return (
      <Card className="shadow-lg border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Currency Converter</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <AlertTriangle className="h-8 w-8 text-destructive mr-2" />
          <p className="text-destructive-foreground">Error loading currencies: {errorCurrencies.message}</p>
        </CardContent>
      </Card>
    );
  }
  
  const toCurrencyDetails = getCurrencyDetails(toCurrency);

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-center text-primary">Currency Converter</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div className="space-y-2">
            <label htmlFor="amount" className="text-sm font-medium text-muted-foreground">Amount</label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value || '')} // Ensure empty string if cleared
              placeholder="Enter amount"
              className="text-base"
              min="0"
            />
          </div>
           <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">From</label>
            <CurrencySelector
              currencies={currencies}
              value={fromCurrency}
              onChange={setFromCurrency}
              placeholder="From currency"
            />
          </div>
        </div>
        
        <div className="flex items-center justify-center my-2 md:my-0">
            <Button variant="ghost" size="icon" onClick={handleSwapCurrencies} aria-label="Swap currencies" className="text-accent hover:bg-accent/10">
                <ArrowRightLeft className="h-5 w-5" />
            </Button>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">To</label>
          <CurrencySelector
            currencies={currencies}
            value={toCurrency}
            onChange={setToCurrency}
            placeholder="To currency"
          />
        </div>

        <Button onClick={handleConvert} disabled={isLoading || !amount || !fromCurrency || !toCurrency} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 rounded-md">
          {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
          Convert
        </Button>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2" />
            {error}
          </div>
        )}
        
        {convertedAmount !== null && (
          <div className="mt-6 p-6 bg-secondary/50 rounded-lg text-center shadow-inner">
            <p className="text-sm text-muted-foreground">Converted Amount</p>
            <p className="text-3xl font-bold text-primary">
              {convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="ml-1 text-2xl font-normal text-muted-foreground">
                {toCurrencyDetails?.symbol || ''} {toCurrency}
              </span>
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end p-4 border-t">
        {fromCurrency && toCurrency && fromCurrency !== toCurrency && (
          <FavoriteButton from={fromCurrency} to={toCurrency} />
        )}
      </CardFooter>
    </Card>
  );
}
