'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useCurrencies } from '@/hooks/use-currencies';
import { getHistoricalRates } from '@/lib/frankfurter';
import type { HistoricalDataPoint, Currency } from '@/lib/types';
import { format, subDays } from 'date-fns';
import { Loader2, AlertTriangle, BarChart3 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const DEFAULT_CHART_FROM_CURRENCY = 'USD';
const DEFAULT_CHART_TO_CURRENCY = 'EUR';
const HISTORY_DAYS = 7;

export function HistoricalChart() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  const [fromCurrency, setFromCurrency] = useState<string>(DEFAULT_CHART_FROM_CURRENCY);
  const [toCurrency, setToCurrency] = useState<string>(DEFAULT_CHART_TO_CURRENCY);
  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchHistoricalData = useCallback(async () => {
    if (!fromCurrency || !toCurrency || fromCurrency === toCurrency) {
      setHistoricalData([]);
      if (fromCurrency === toCurrency && fromCurrency) {
        setError("Base and target currency cannot be the same for historical data.");
      }
      return;
    }

    setIsLoading(true);
    setError(null);
    setHistoricalData([]);

    try {
      const endDate = new Date();
      const startDate = subDays(endDate, HISTORY_DAYS -1); // Fetch for the last 7 days including today
      
      const formattedStartDate = format(startDate, 'yyyy-MM-dd');
      const formattedEndDate = format(endDate, 'yyyy-MM-dd');

      const data = await getHistoricalRates(formattedStartDate, formattedEndDate, fromCurrency, toCurrency);
      
      if (data && data.rates) {
        const processedData: HistoricalDataPoint[] = Object.entries(data.rates)
          .map(([date, ratesObj]) => ({
            date: format(new Date(date), 'MMM dd'), // Format date for display
            rate: ratesObj[toCurrency],
          }))
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()); // Ensure dates are sorted

        if (processedData.length === 0) {
            throw new Error('No historical data found for the selected period or currency pair.');
        }
        setHistoricalData(processedData);
      } else {
        throw new Error('Could not fetch historical rates. The API might be temporarily unavailable or the currency pair is not supported.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred while fetching historical data.';
      setError(errorMessage);
      toast({
        title: "Chart Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [fromCurrency, toCurrency, toast]);

  useEffect(() => {
    if (currencies.length > 0) {
      // Set default currencies if not already set
      if (!currencies.find(c => c.code === fromCurrency)) {
          setFromCurrency(DEFAULT_CHART_FROM_CURRENCY);
      }
      if (!currencies.find(c => c.code === toCurrency)) {
          setToCurrency(DEFAULT_CHART_TO_CURRENCY);
      }
      fetchHistoricalData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currencies, fetchHistoricalData]);


  if (loadingCurrencies) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Historical Rates (Last {HISTORY_DAYS} Days)</CardTitle>
        </CardHeader>
        <CardContent className="h-[350px] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
           <p className="ml-2">Loading currency data...</p>
        </CardContent>
      </Card>
    );
  }

  if (errorCurrencies) {
     return (
      <Card className="shadow-lg border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Historical Rates (Last {HISTORY_DAYS} Days)</CardTitle>
        </CardHeader>
        <CardContent className="h-[350px] flex items-center justify-center">
          <AlertTriangle className="h-8 w-8 text-destructive mr-2" />
          <p className="text-destructive-foreground">Error loading currencies for chart: {errorCurrencies.message}</p>
        </CardContent>
      </Card>
    );
  }
  
  const fromCurrencyDetails = getCurrencyDetails(fromCurrency);
  const toCurrencyDetails = getCurrencyDetails(toCurrency);

  const chartConfig = {
    rate: {
      label: `${toCurrencyDetails?.symbol || ''}${toCurrency} / ${fromCurrencyDetails?.symbol || ''}${fromCurrency}`,
      color: "hsl(var(--accent))",
    },
  } satisfies import('@/components/ui/chart').ChartConfig;


  return (
    <Card className="w-full shadow-xl rounded-lg">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl font-semibold text-primary">Historical Rates (Last {HISTORY_DAYS} Days)</CardTitle>
        <CardDescription>
          {fromCurrencyDetails && toCurrencyDetails ? 
            `Exchange rate from ${fromCurrencyDetails.symbol || ''}${fromCurrencyDetails.code} to ${toCurrencyDetails.symbol || ''}${toCurrencyDetails.code}` 
            : "Select currencies to view historical data"}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 items-center">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">From Currency</label>
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="From" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map(c => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.symbol && <span className="mr-2 opacity-70">{c.symbol}</span>}
                    {c.code} - {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">To Currency</label>
            <Select value={toCurrency} onValueChange={setToCurrency}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="To" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map(c => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.symbol && <span className="mr-2 opacity-70">{c.symbol}</span>}
                    {c.code} - {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={fetchHistoricalData} disabled={isLoading || !fromCurrency || !toCurrency || fromCurrency === toCurrency} className="md:self-end bg-accent hover:bg-accent/90 text-accent-foreground rounded-md">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BarChart3 className="mr-2 h-4 w-4" />}
            Load Chart
          </Button>
        </div>

        {error && (
          <div className="h-[300px] flex flex-col items-center justify-center text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-4">
            <AlertTriangle className="h-8 w-8 mb-2" />
            <p className="font-medium">Error loading chart data:</p>
            <p className="text-sm text-center">{error}</p>
          </div>
        )}
        {!error && !isLoading && historicalData.length === 0 && fromCurrency && toCurrency && fromCurrency !== toCurrency && (
             <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground bg-muted/50 rounded-md p-4">
                <BarChart3 className="h-12 w-12 mb-4 text-muted-foreground/50" />
                <p className="font-medium">No data available.</p>
                <p className="text-sm text-center">Could not retrieve historical data for {fromCurrencyDetails?.code} to {toCurrencyDetails?.code}. Try another pair or check back later.</p>
            </div>
        )}
        {!error && !isLoading && historicalData.length > 0 && (
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} domain={['auto', 'auto']} tickFormatter={(value) => value.toFixed(4)} />
                <Tooltip
                  content={<ChartTooltipContent indicator="dot" hideLabel />}
                  cursor={{ stroke: "hsl(var(--accent))", strokeWidth: 1.5, strokeDasharray: "3 3" }}                  
                />
                <Legend content={<ChartLegendContent />} />
                <Line type="monotone" dataKey="rate" stroke="var(--color-rate)" strokeWidth={2} dot={{ r: 3, fill: "var(--color-rate)" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}
        {isLoading && (
           <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-accent" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
