'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { CurrencySelector } from '@/components/currency/currency-selector';
import { useCurrencies } from '@/hooks/use-currencies';
import { getLatestRates } from '@/lib/frankfurter';
import { Loader2, AlertTriangle, CalculatorIcon, Percent } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export function ConversionCalculator() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  const [productPrice, setProductPrice] = useState<string>('');
  const [taxRate, setTaxRate] = useState<string>(''); // Percentage
  const [shippingCost, setShippingCost] = useState<string>('');
  const [sourceCurrency, setSourceCurrency] = useState<string>('USD');
  const [targetCurrency, setTargetCurrency] = useState<string>('EUR');
  
  const [totalInSource, setTotalInSource] = useState<number | null>(null);
  const [totalInTarget, setTotalInTarget] = useState<number | null>(null);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorCalc, setErrorCalc] = useState<string | null>(null); // Renamed to avoid conflict
  const { toast } = useToast();

  const calculateTotal = useCallback(() => {
    setErrorCalc(null);
    const price = parseFloat(productPrice);
    const tax = parseFloat(taxRate);
    const shipping = parseFloat(shippingCost);

    if (isNaN(price) || price < 0) {
      setErrorCalc("Product price must be a valid positive number.");
      setTotalInSource(null);
      setTotalInTarget(null);
      return null;
    }
    
    let currentTotal = price;
    if (!isNaN(tax) && tax >= 0) {
      currentTotal += price * (tax / 100);
    }
    if (!isNaN(shipping) && shipping >= 0) {
      currentTotal += shipping;
    }
    setTotalInSource(currentTotal);
    return currentTotal;
  }, [productPrice, taxRate, shippingCost]);


  const handleConvertTotal = async () => {
    const currentTotalInSource = calculateTotal();
    if (currentTotalInSource === null || currentTotalInSource < 0) {
        setTotalInTarget(null);
        return;
    }
    if (!sourceCurrency || !targetCurrency) {
        setErrorCalc("Please select source and target currencies.");
        setTotalInTarget(null);
        return;
    }
    if (sourceCurrency === targetCurrency) {
        setTotalInTarget(currentTotalInSource);
        return;
    }

    setIsLoading(true);
    setErrorCalc(null);
    try {
      const data = await getLatestRates(sourceCurrency, targetCurrency);
      if (data && data.rates && data.rates[targetCurrency]) {
        const rate = data.rates[targetCurrency];
        setTotalInTarget(currentTotalInSource * rate);
      } else {
        throw new Error('Could not fetch conversion rate for the total amount.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setErrorCalc(errorMessage);
      setTotalInTarget(null);
      toast({ title: "Conversion Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    calculateTotal();
    setTotalInTarget(null); 
  }, [productPrice, taxRate, shippingCost, calculateTotal]);

   useEffect(() => {
    if (currencies.length > 0) {
        if (!sourceCurrency || !currencies.find(c => c.code === sourceCurrency)) {
            setSourceCurrency(currencies.find(c => c.code === 'USD')?.code || currencies[0]?.code || '');
        }
        if (!targetCurrency || !currencies.find(c => c.code === targetCurrency)) {
            setTargetCurrency(currencies.find(c => c.code === 'EUR')?.code || currencies[1]?.code || '');
        }
    }
  }, [currencies, sourceCurrency, targetCurrency]);


  if (loadingCurrencies) {
    return (
      <Card className="shadow-lg">
        <CardHeader><CardTitle>Shopping Calculator</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <Loader2 className="h-8 w-8 animate-spin text-accent" /><p className="ml-2">Loading currencies...</p>
        </CardContent>
      </Card>
    );
  }
  
  if (errorCurrencies) {
     return (
      <Card className="shadow-lg border-destructive">
        <CardHeader><CardTitle className="text-destructive">Shopping Calculator</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <AlertTriangle className="h-8 w-8 text-destructive mr-2" />
          <p className="text-destructive-foreground">Error loading currencies: {errorCurrencies.message}</p>
        </CardContent>
      </Card>
    );
  }
  
  const sourceCurrencyDetails = getCurrencyDetails(sourceCurrency);
  const targetCurrencyDetails = getCurrencyDetails(targetCurrency);

  return (
    <Card className="w-full max-w-xl mx-auto shadow-xl rounded-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-center text-primary flex items-center justify-center gap-2">
            <CalculatorIcon className="h-7 w-7 text-accent" /> Shopping Cost Calculator
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground">
          Calculate total product cost including taxes and shipping, then convert to another currency.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="productPrice">Product Price</Label>
            <Input id="productPrice" type="number" placeholder="e.g., 50.00" value={productPrice} onChange={e => setProductPrice(e.target.value)} min="0"/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sourceCurrency">Price Currency</Label>
            <CurrencySelector currencies={currencies} value={sourceCurrency} onChange={setSourceCurrency} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="taxRate">Tax Rate (%)</Label>
            <div className="relative">
                <Input id="taxRate" type="number" placeholder="e.g., 7.5" value={taxRate} onChange={e => setTaxRate(e.target.value)} min="0" className="pr-8"/>
                <Percent className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="shippingCost">Shipping Cost</Label>
            <Input id="shippingCost" type="number" placeholder="e.g., 5.00" value={shippingCost} onChange={e => setShippingCost(e.target.value)} min="0"/>
          </div>
        </div>
        
        {totalInSource !== null && totalInSource >= 0 && (
          <div className="p-4 bg-secondary/30 rounded-md shadow-inner">
            <p className="text-sm text-muted-foreground">Total in Source Currency:</p>
            <p className="text-2xl font-bold text-primary">
                {totalInSource.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} 
                <span className="ml-1 text-xl font-normal text-muted-foreground">{sourceCurrencyDetails?.symbol || ''} {sourceCurrency}</span>
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="targetCurrency">Convert Total To</Label>
          <CurrencySelector currencies={currencies} value={targetCurrency} onChange={setTargetCurrency} />
        </div>

        <Button onClick={handleConvertTotal} disabled={isLoading || totalInSource === null || totalInSource < 0} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 rounded-md">
          {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
          Calculate & Convert Total
        </Button>
        
        {errorCalc && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
            {errorCalc}
          </div>
        )}

      </CardContent>
      {totalInTarget !== null && (
        <CardFooter className="p-6 border-t bg-secondary/30 rounded-b-lg">
            <div className="w-full text-center">
              <p className="text-sm text-muted-foreground">Estimated Total in Target Currency:</p>
              <p className="text-3xl font-bold text-accent">
                {totalInTarget.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} 
                <span className="ml-1 text-2xl font-normal text-muted-foreground">{targetCurrencyDetails?.symbol || ''} {targetCurrency}</span>
              </p>
            </div>
        </CardFooter>
      )}
    </Card>
  );
}
