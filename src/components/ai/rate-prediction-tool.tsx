'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { CurrencySelector } from '@/components/currency/currency-selector';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrencies } from '@/hooks/use-currencies';
import { predictExchangeRate, PredictExchangeRateOutput } from '@/ai/flows/ai-powered-rate-prediction';
import { Loader2, AlertTriangle, Zap, TrendingUp } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Progress } from '@/components/ui/progress';

const formSchema = z.object({
  baseCurrency: z.string().min(1, "Base currency is required"),
  targetCurrency: z.string().min(1, "Target currency is required"),
  timeframe: z.string().min(1, "Timeframe is required"),
  amount: z.coerce.number().positive("Amount must be positive").optional(),
}).refine(data => data.baseCurrency !== data.targetCurrency, {
  message: "Base and target currencies cannot be the same.",
  path: ["targetCurrency"], 
});

type PredictionFormValues = z.infer<typeof formSchema>;

const timeframes = [
  { value: "1 day", label: "Next Day" },
  { value: "1 week", label: "Next Week" },
  { value: "1 month", label: "Next Month" },
  { value: "3 months", label: "Next 3 Months" },
];

export function RatePredictionTool() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  const [prediction, setPrediction] = useState<PredictExchangeRateOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<PredictionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      baseCurrency: 'USD',
      targetCurrency: 'EUR',
      timeframe: '1 week',
      amount: 100,
    },
  });

  const onSubmit: SubmitHandler<PredictionFormValues> = async (data) => {
    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const result = await predictExchangeRate(data);
      setPrediction(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to predict exchange rate.";
      setError(errorMessage);
      toast({
        title: "Prediction Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingCurrencies) {
    return (
      <Card className="shadow-lg">
        <CardHeader><CardTitle>AI Rate Prediction</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <Loader2 className="h-8 w-8 animate-spin text-accent" /><p className="ml-2">Loading currencies...</p>
        </CardContent>
      </Card>
    );
  }
  
  if (errorCurrencies) {
     return (
      <Card className="shadow-lg border-destructive">
        <CardHeader><CardTitle className="text-destructive">AI Rate Prediction</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center p-10">
          <AlertTriangle className="h-8 w-8 text-destructive mr-2" />
          <p className="text-destructive-foreground">Error loading currencies: {errorCurrencies.message}</p>
        </CardContent>
      </Card>
    );
  }
  
  const targetCurrencyDetails = prediction ? getCurrencyDetails(form.getValues().targetCurrency) : null;


  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-center text-primary flex items-center justify-center gap-2">
            <Zap className="h-7 w-7 text-accent" /> AI Rate Prediction
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground">
          Get AI-powered predictions for future exchange rates.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (Optional)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="baseCurrency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Base Currency</FormLabel>
                    <CurrencySelector
                      currencies={currencies}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select base currency"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetCurrency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Currency</FormLabel>
                    <CurrencySelector
                      currencies={currencies}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select target currency"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timeframe"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prediction Timeframe</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select timeframe" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeframes.map(tf => (
                          <SelectItem key={tf.value} value={tf.value}>{tf.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <Button type="submit" disabled={isLoading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 rounded-md">
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <TrendingUp className="mr-2 h-5 w-5" />}
              Predict Rate
            </Button>
          </CardContent>
        </form>
      </Form>

      {error && (
        <CardFooter className="p-6 border-t">
          <div className="w-full p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
            {error}
          </div>
        </CardFooter>
      )}

      {prediction && (
        <CardFooter className="p-6 border-t flex-col items-start space-y-4 bg-secondary/30 rounded-b-lg">
          <h3 className="text-xl font-semibold text-primary">Prediction Result:</h3>
          <div className="w-full space-y-3 p-4 bg-background rounded-md shadow">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">
                Predicted Rate ({targetCurrencyDetails?.symbol || ''} {targetCurrencyDetails?.code || form.getValues().targetCurrency}):
              </span>
              <span className="text-2xl font-bold text-accent">
                {prediction.predictedRate ? prediction.predictedRate.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : "N/A"}
              </span>
            </div>
            
            <div className="space-y-1">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Confidence:</span>
                    <span className={`font-medium ${prediction.confidence > 0.7 ? 'text-green-600' : prediction.confidence > 0.4 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {(prediction.confidence * 100).toFixed(0)}%
                    </span>
                </div>
                <Progress value={prediction.confidence * 100} className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-red-500 [&>div]:via-yellow-500 [&>div]:to-green-500" />
            </div>

            <div>
              <span className="text-sm font-medium text-muted-foreground">Factors & Reasoning:</span>
              <p className="text-sm text-foreground/90 mt-1 p-2 bg-muted/50 rounded-sm">{prediction.reason || "No specific reasoning provided."}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground italic w-full text-center pt-2">
            Disclaimer: AI predictions are not financial advice. Use for informational purposes only.
          </p>
        </CardFooter>
      )}
    </Card>
  );
}
