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
import { format, subDays, subMonths } from 'date-fns';
import { Loader2, AlertTriangle, BarChart3, CalendarDays } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const DEFAULT_CHART_FROM_CURRENCY = 'USD';
const DEFAULT_CHART_TO_CURRENCY = 'EUR';

type Timeframe = '7d' | '1m' | '3m';

const TIMEFRAME_OPTIONS: { value: Timeframe, label: string, days: number }[] = [
  { value: '7d', label: '7 Days', days: 7 },
  { value: '1m', label: '1 Month', days: 30 },
  { value: '3m', label: '3 Months', days: 90 },
];

export function HistoricalChart() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  const [fromCurrency, setFromCurrency] = useState<string>(DEFAULT_CHART_FROM_CURRENCY);
  const [toCurrency, setToCurrency] = useState<string>(DEFAULT_CHART_TO_CURRENCY);
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('7d');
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
      let startDate: Date;
      const timeframeOption = TIMEFRAME_OPTIONS.find(tf => tf.value === selectedTimeframe);

      if (!timeframeOption) {
        throw new Error("Invalid timeframe selected");
      }

      if (selectedTimeframe === '7d') {
        startDate = subDays(endDate, timeframeOption.days -1);
      } else if (selectedTimeframe === '1m') {
        startDate = subMonths(endDate, 1);
      } else { // 3m
        startDate = subMonths(endDate, 3);
      }
      
      const formattedStartDate = format(startDate, 'yyyy-MM-dd');
      const formattedEndDate = format(endDate, 'yyyy-MM-dd');

      const data = await getHistoricalRates(formattedStartDate, formattedEndDate, fromCurrency, toCurrency);
      
      if (data && data.rates) {
        const processedData: HistoricalDataPoint[] = Object.entries(data.rates)
          .map(([date, ratesObj]) => ({
            date: format(new Date(date), 'MMM dd'), // Format date for display
            rate: ratesObj[toCurrency],
          }))
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()); 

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
  }, [fromCurrency, toCurrency, selectedTimeframe, toast]);

  useEffect(() => {
    if (currencies.length > 0) {
      if (!currencies.find(c => c.code === fromCurrency)) {
          setFromCurrency(DEFAULT_CHART_FROM_CURRENCY);
      }
      if (!currencies.find(c => c.code === toCurrency)) {
          setToCurrency(DEFAULT_CHART_TO_CURRENCY);
      }
      fetchHistoricalData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currencies, fetchHistoricalData]); // fetchHistoricalData will be called when from/to/timeframe changes too via its own trigger


  if (loadingCurrencies) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Historical Rates</CardTitle>
        </CardHeader>
        <CardContent className="h-[400px] flex items-center justify-center">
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
          <CardTitle className="text-destructive">Historical Rates</CardTitle>
        </CardHeader>
        <CardContent className="h-[400px] flex items-center justify-center">
          <AlertTriangle className="h-8 w-8 text-destructive mr-2" />
          <p className="text-destructive-foreground">Error loading currencies for chart: {errorCurrencies.message}</p>
        </CardContent>
      </Card>
    );
  }
  
  const fromCurrencyDetails = getCurrencyDetails(fromCurrency);
  const toCurrencyDetails = getCurrencyDetails(toCurrency);
  const currentDayCount = TIMEFRAME_OPTIONS.find(tf => tf.value === selectedTimeframe)?.label || `${selectedTimeframe}`;

  const chartConfig = {
    rate: {
      label: `${toCurrencyDetails?.symbol || ''}${toCurrency} / ${fromCurrencyDetails?.symbol || ''}${fromCurrency}`,
      color: "hsl(var(--accent))",
    },
  } satisfies import('@/components/ui/chart').ChartConfig;


  return (
    <Card className="w-full shadow-xl rounded-lg">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl font-semibold text-primary">Historical Rates (Last {currentDayCount})</CardTitle>
        <CardDescription>
          {fromCurrencyDetails && toCurrencyDetails ? 
            `Exchange rate from ${fromCurrencyDetails.symbol || ''}${fromCurrencyDetails.code} to ${toCurrencyDetails.symbol || ''}${toCurrencyDetails.code}` 
            : "Select currencies to view historical data"}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-end gap-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-grow">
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
          </div>
          <div className="flex flex-col sm:flex-row gap-2 items-center md:items-end">
             <div className="space-y-1 w-full sm:w-auto">
                <label className="text-xs font-medium text-muted-foreground flex items-center">
                    <CalendarDays className="h-3 w-3 mr-1.5"/> Timeframe
                </label>
                <ToggleGroup 
                    type="single" 
                    defaultValue="7d" 
                    value={selectedTimeframe}
                    onValueChange={(value: Timeframe) => { if (value) setSelectedTimeframe(value)}}
                    aria-label="Select timeframe"
                    className="w-full sm:w-auto"
                >
                    {TIMEFRAME_OPTIONS.map(tf => (
                        <ToggleGroupItem key={tf.value} value={tf.value} aria-label={tf.label} className="text-xs px-2.5 py-1.5 h-auto flex-1 sm:flex-initial">
                            {tf.label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>
            <Button onClick={fetchHistoricalData} disabled={isLoading || !fromCurrency || !toCurrency || fromCurrency === toCurrency} className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-md w-full sm:w-auto">
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BarChart3 className="mr-2 h-4 w-4" />}
              Load Chart
            </Button>
          </div>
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
