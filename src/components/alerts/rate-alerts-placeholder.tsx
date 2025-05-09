
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm, SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CurrencySelector } from '@/components/currency/currency-selector';
import { useCurrencies } from '@/hooks/use-currencies';
import { getLatestRates } from '@/lib/frankfurter';
import { useToast } from "@/hooks/use-toast";
import { BellRing, AlertTriangle, Trash2, Loader2, PlusCircle, CheckCircle, ListChecks } from 'lucide-react';
import type { Currency } from '@/lib/types';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ScrollArea } from '../ui/scroll-area';

interface RateAlert {
  id: string;
  baseCurrency: string;
  targetCurrency: string;
  condition: 'above' | 'below';
  targetRate: number;
  createdAt: string; // ISO String
}

const RATE_ALERTS_STORAGE_KEY = 'currencyCompanionRateAlerts';

const alertFormSchema = z.object({
  baseCurrency: z.string().min(1, "Base currency is required"),
  targetCurrency: z.string().min(1, "Target currency is required"),
  condition: z.enum(['above', 'below'], { required_error: "Condition is required" }),
  targetRate: z.coerce.number().positive({ message: "Target rate must be a positive number." }),
}).refine(data => data.baseCurrency !== data.targetCurrency, {
  message: "Base and target currencies cannot be the same.",
  path: ["targetCurrency"],
});

type AlertFormValues = z.infer<typeof alertFormSchema>;

export function RateAlerts() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  const [activeAlerts, setActiveAlerts] = useState<RateAlert[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false); // For form submission
  const [isCheckingAlerts, setIsCheckingAlerts] = useState<boolean>(false);
  const { toast } = useToast();

  const form = useForm<AlertFormValues>({
    resolver: zodResolver(alertFormSchema),
    defaultValues: {
      baseCurrency: 'USD',
      targetCurrency: 'EUR',
      condition: 'above',
      targetRate: 1.1,
    },
  });

  useEffect(() => {
    try {
      const storedAlerts = localStorage.getItem(RATE_ALERTS_STORAGE_KEY);
      if (storedAlerts) {
        setActiveAlerts(JSON.parse(storedAlerts));
      }
    } catch (error) {
      console.error("Failed to load rate alerts from localStorage", error);
      toast({ title: "Error", description: "Could not load saved alerts.", variant: "destructive" });
    }
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(RATE_ALERTS_STORAGE_KEY, JSON.stringify(activeAlerts));
    } catch (error) {
      console.error("Failed to save rate alerts to localStorage", error);
      toast({ title: "Error", description: "Could not save alerts.", variant: "destructive" });
    }
  }, [activeAlerts, toast]);

  const onSubmit: SubmitHandler<AlertFormValues> = (data) => {
    setIsLoading(true);
    const newAlert: RateAlert = {
      id: Date.now().toString(),
      baseCurrency: data.baseCurrency,
      targetCurrency: data.targetCurrency,
      condition: data.condition,
      targetRate: data.targetRate,
      createdAt: new Date().toISOString(),
    };
    setActiveAlerts(prevAlerts => [...prevAlerts, newAlert]);
    toast({
      title: "Alert Set",
      description: `Notification set for ${data.baseCurrency}/${data.targetCurrency} ${data.condition === 'above' ? '>' : '<'} ${data.targetRate}.`,
      variant: "default",
      action: <CheckCircle className="h-5 w-5 text-green-500" />,
    });
    form.reset({ 
        baseCurrency: data.baseCurrency, // Keep base currency
        targetCurrency: '', // Clear target
        condition: data.condition, // Keep condition
        targetRate: 0 // Clear rate
    });
    setIsLoading(false);
  };

  const handleRemoveAlert = (alertId: string) => {
    setActiveAlerts(prevAlerts => prevAlerts.filter(alert => alert.id !== alertId));
    toast({ title: "Alert Removed", variant: "default" });
  };

  const checkAllAlerts = useCallback(async () => {
    if (activeAlerts.length === 0) {
      toast({ title: "No Active Alerts", description: "There are no alerts to check." });
      return;
    }
    setIsCheckingAlerts(true);
    let notificationsFired = 0;
    try {
      for (const alert of activeAlerts) {
        const ratesData = await getLatestRates(alert.baseCurrency, alert.targetCurrency);
        if (ratesData && ratesData.rates && ratesData.rates[alert.targetCurrency]) {
          const currentRate = ratesData.rates[alert.targetCurrency];
          let conditionMet = false;
          if (alert.condition === 'above' && currentRate > alert.targetRate) {
            conditionMet = true;
          } else if (alert.condition === 'below' && currentRate < alert.targetRate) {
            conditionMet = true;
          }

          if (conditionMet) {
            notificationsFired++;
            toast({
              title: `Rate Alert Triggered! (${alert.baseCurrency}/${alert.targetCurrency})`,
              description: `Current rate ${currentRate.toFixed(4)} is ${alert.condition} your target of ${alert.targetRate.toFixed(4)}.`,
              variant: "default",
              duration: 10000, // Longer duration for important alerts
              action: <BellRing className="h-5 w-5 text-accent" />,
            });
            // Optional: remove alert after triggering
            // handleRemoveAlert(alert.id); 
          }
        } else {
          console.warn(`Could not fetch rate for ${alert.baseCurrency} to ${alert.targetCurrency}`);
        }
      }
      if (notificationsFired === 0) {
        toast({ title: "Alerts Checked", description: "No alert conditions met." });
      }
    } catch (error) {
      console.error("Error checking alerts:", error);
      toast({ title: "Error Checking Alerts", description: (error as Error).message, variant: "destructive" });
    } finally {
      setIsCheckingAlerts(false);
    }
  }, [activeAlerts, toast]);


  if (loadingCurrencies) {
    return (
      <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg">
        <CardHeader className="text-center">
          <Loader2 className="h-12 w-12 text-accent mx-auto mb-4 animate-spin" />
          <CardTitle className="text-3xl font-bold text-primary">Loading Currencies...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (errorCurrencies) {
    return (
      <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg border-destructive">
        <CardHeader className="text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <CardTitle className="text-3xl font-bold text-destructive">Error Loading Currencies</CardTitle>
          <CardDescription className="text-destructive-foreground">{errorCurrencies.message}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg">
        <CardHeader className="text-center">
          <BellRing className="h-12 w-12 text-accent mx-auto mb-4" />
          <CardTitle className="text-3xl font-bold text-primary">Set Custom Rate Alert</CardTitle>
          <CardDescription className="text-muted-foreground">
            Get notified when your target exchange rates are met.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <FormField
                  control={form.control}
                  name="baseCurrency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From Currency</FormLabel>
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
                      <FormLabel>To Currency</FormLabel>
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
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <FormField
                  control={form.control}
                  name="condition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notify me when rate is</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select condition" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="above">Above</SelectItem>
                          <SelectItem value="below">Below</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="targetRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Rate</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 1.25" {...field} step="0.0001" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                Set Alert
              </Button>
            </CardContent>
          </form>
        </Form>
      </Card>

      <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary">Active Alerts</CardTitle>
          <CardDescription className="text-muted-foreground">
            Manage your saved rate alerts.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {activeAlerts.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">You have no active alerts.</p>
          ) : (
            <ScrollArea className="h-[200px] pr-3">
            <ul className="space-y-3">
              {activeAlerts.map((alert) => {
                 const baseDetails = getCurrencyDetails(alert.baseCurrency);
                 const targetDetails = getCurrencyDetails(alert.targetCurrency);
                return (
                <li key={alert.id} className="flex items-center justify-between p-3 bg-secondary/40 rounded-md shadow-sm">
                  <div>
                    <span className="font-medium text-primary">
                      {baseDetails?.symbol || alert.baseCurrency} To {targetDetails?.symbol || alert.targetCurrency}
                    </span>
                    <span className="text-sm text-muted-foreground ml-2">
                      ({alert.condition === 'above' ? '>' : '<'} {alert.targetRate.toFixed(4)})
                    </span>
                    <p className="text-xs text-muted-foreground/80">
                      Set: {new Date(alert.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveAlert(alert.id)} className="text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              )})}
            </ul>
            </ScrollArea>
          )}
        </CardContent>
        {activeAlerts.length > 0 && (
          <CardFooter>
            <Button onClick={checkAllAlerts} disabled={isCheckingAlerts} className="w-full">
              {isCheckingAlerts ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ListChecks className="mr-2 h-4 w-4" />}
              Check All Alerts Now
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}

// For RateAlertsPlaceholder, it used to be:
// export function RateAlertsPlaceholder() { /* ... old placeholder code ... */ }
// Now, it's replaced by the functional RateAlerts component above.
// The page using it will import RateAlerts.
// (No need to export RateAlertsPlaceholder anymore unless specifically asked to keep it)
```></content>
  </change>
  <change>
    <file>src/app/rate-alerts/page.tsx</file>
    <description>Update import from RateAlertsPlaceholder to RateAlerts and use the new component.</description>
    <content><![CDATA[
import { RateAlerts } from '@/components/alerts/rate-alerts-placeholder'; // File name remains, component name changes

export const metadata = {
  title: 'Custom Rate Alerts', // Updated title
};

export default function RateAlertsPage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <RateAlerts />
    </div>
  );
}
```