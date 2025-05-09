
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CurrencySelector } from './currency-selector';
import { useCurrencies } from '@/hooks/use-currencies';
import { getLatestRates } from '@/lib/frankfurter';
import type { FrankfurterRate } from '@/lib/types';
import { PlusCircle, XCircle, Loader2, AlertTriangle, ListChecks } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from '@/components/ui/scroll-area';

const MAX_TARGET_CURRENCIES = 5; // Arbitrary limit

export function MultiCurrencyConverter() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies } = useCurrencies();
  const [amount, setAmount] = useState<string>('100');
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [targetCurrencies, setTargetCurrencies] = useState<string[]>(['EUR', 'GBP']);
  const [results, setResults] = useState<FrankfurterRate | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAddTargetCurrency = () => {
    if (targetCurrencies.length < MAX_TARGET_CURRENCIES) {
      // Find a currency not already selected
      const nextCurrency = currencies.find(c => !targetCurrencies.includes(c.code) && c.code !== fromCurrency);
      if (nextCurrency) {
        setTargetCurrencies([...targetCurrencies, nextCurrency.code]);
      } else if (currencies.length > 0) {
        // Fallback if all unique are used or only one currency left
        const fallback = currencies.find(c => c.code !== fromCurrency && !targetCurrencies.includes(c.code)) || currencies[0];
        if (fallback && fallback.code !== fromCurrency && !targetCurrencies.includes(fallback.code)) {
             setTargetCurrencies([...targetCurrencies, fallback.code]);
        } else {
            toast({ title: "Cannot Add Currency", description: "No more unique currencies available to add.", variant: "default"});
        }
      }
    } else {
        toast({ title: "Limit Reached", description: `You can select up to ${MAX_TARGET_CURRENCIES} target currencies.`, variant: "default"});
    }
  };

  const handleRemoveTargetCurrency = (index: number) => {
    setTargetCurrencies(targetCurrencies.filter((_, i) => i !== index));
    setResults(null); // Clear results when a currency is removed
  };

  const handleTargetCurrencyChange = (index: number, value: string) => {
    const newTargets = [...targetCurrencies];
    // Prevent selecting the same currency multiple times or same as fromCurrency
    if (value === fromCurrency || newTargets.some((t, i) => i !== index && t === value)) {
        toast({ title: "Invalid Selection", description: "Currency already selected or same as source.", variant: "destructive"});
        return;
    }
    newTargets[index] = value;
    setTargetCurrencies(newTargets);
    setResults(null); // Clear results on change
  };

  const handleConvert = useCallback(async () => {
    if (!amount || !fromCurrency || targetCurrencies.length === 0) {
      setError('Please fill in amount, source currency, and at least one target currency.');
      return;
    }
    if (targetCurrencies.some(target => target === fromCurrency)) {
        setError('Source and target currencies cannot be the same.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      const data = await getLatestRates(fromCurrency, targetCurrencies);
      if (data && data.rates) {
        setResults(data.rates);
      } else {
        throw new Error('Could not fetch conversion rates.');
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
  }, [amount, fromCurrency, targetCurrencies, toast]);
  
  useEffect(() => {
    if (currencies.length > 0) {
        if (!currencies.find(c => c.code === fromCurrency)) {
            setFromCurrency(currencies[0]?.code || '');
        }
        const updatedTargets = targetCurrencies.filter(tc => currencies.find(c => c.code === tc));
        if (updatedTargets.length === 0 && currencies.length > 1) {
            setTargetCurrencies([currencies[1]?.code || '']);
        } else if (updatedTargets.length > 0) { // Ensure targetCurrencies is not empty before setting
            setTargetCurrencies(updatedTargets);
        } else if (currencies.length > 0 && fromCurrency !== currencies[0]?.code) { // if only one currency and it's not the fromCurrency
             setTargetCurrencies([currencies[0]?.code]);
        }
    }
  }, [currencies, fromCurrency]); // Only run when currencies load or fromCurrency changes its validity

  if (loadingCurrencies) {
    return (
      <Card className="shadow-lg">
        <CardHeader><CardTitle>Multi-Currency Converter</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <Loader2 className="h-8 w-8 animate-spin text-accent" /><p className="ml-2">Loading currencies...</p>
        </CardContent>
      </Card>
    );
  }
  
  if (errorCurrencies) {
     return (
      <Card className="shadow-lg border-destructive">
        <CardHeader><CardTitle className="text-destructive">Multi-Currency Converter</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <AlertTriangle className="h-8 w-8 text-destructive mr-2" />
          <p className="text-destructive-foreground">Error loading currencies: {errorCurrencies.message}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-center text-primary">Multi-Currency Converter</CardTitle>
        <CardDescription className="text-center text-muted-foreground">Convert one currency to multiple target currencies simultaneously.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="multi-amount" className="text-sm font-medium text-muted-foreground">Amount</label>
            <Input
              id="multi-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="text-base"
              min="0"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">From Currency</label>
            <CurrencySelector
              currencies={currencies}
              value={fromCurrency}
              onChange={setFromCurrency}
              placeholder="Source currency"
            />
          </div>
        </div>

        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-muted-foreground">To Currencies (max {MAX_TARGET_CURRENCIES})</label>
                 <Button variant="outline" size="sm" onClick={handleAddTargetCurrency} disabled={targetCurrencies.length >= MAX_TARGET_CURRENCIES || currencies.length <= targetCurrencies.length +1 /* +1 for fromCurrency */}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Target
                </Button>
            </div>
          {targetCurrencies.map((target, index) => (
            <div key={index} className="flex items-center gap-2">
              <CurrencySelector
                currencies={currencies.filter(c => c.code !== fromCurrency && !targetCurrencies.find((tc, i) => i !== index && tc === c.code ))}
                value={target}
                onChange={(value) => handleTargetCurrencyChange(index, value)}
                placeholder={`Target currency ${index + 1}`}
              />
              <Button variant="ghost" size="icon" onClick={() => handleRemoveTargetCurrency(index)} className="text-destructive hover:bg-destructive/10">
                <XCircle className="h-5 w-5" />
              </Button>
            </div>
          ))}
        </div>
        
        <Button onClick={handleConvert} disabled={isLoading || !amount || !fromCurrency || targetCurrencies.length === 0} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 rounded-md">
          {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <ListChecks className="mr-2 h-5 w-5" />}
          Convert All
        </Button>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2" />
            {error}
          </div>
        )}

        {results && (
          <div className="mt-6 space-y-3">
            <h3 className="text-lg font-semibold text-primary">Conversion Results:</h3>
            <ScrollArea className="h-[150px] border rounded-md p-3 bg-secondary/30 shadow-inner">
              <ul className="space-y-2">
                {Object.entries(results).map(([currencyCode, rate]) => (
                  <li key={currencyCode} className="flex justify-between items-center p-2 bg-background rounded-md shadow-sm">
                    <span className="font-medium text-muted-foreground">{currencyCode}:</span>
                    <span className="font-semibold text-primary">
                      {(parseFloat(amount) * rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

