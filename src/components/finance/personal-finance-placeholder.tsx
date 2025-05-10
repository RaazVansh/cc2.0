
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Wallet, PieChart, Bell, ReceiptText, Target, CheckCircle, Mail, FileSpreadsheet, Coins, Edit3, XCircle, TrendingUp, Loader2, LogIn, LogOut, ExternalLink, Construction, ShieldCheck } from "lucide-react";
import Image from 'next/image';
import { useEffect, useState, useCallback, Suspense } from "react";
import { useCurrencies } from "@/hooks/use-currencies";
import { getLatestRates } from "@/lib/frankfurter";
import { CurrencySelector } from "@/components/currency/currency-selector";
import { ScrollArea } from "@/components/ui/scroll-area";
import ExpenseAnalytics from "./expense-analytics";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter, useSearchParams } from 'next/navigation';
import { Form, FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


// Sample expense data for the chart
const sampleExpenses = [
  { category: "Food", amount: 120, currency: "USD" },
  { category: "Transport", amount: 80, currency: "USD" },
  { category: "Entertainment", amount: 100, currency: "USD" },
  { category: "Bills", amount: 150, currency: "USD" },
  { category: "Shopping", amount: 90, currency: "USD" },
];

// Sample transactions for categorization illustration
const sampleCategorizationTransactions = [
  { id: 1, description: "McDonald's Big Mac", amount: 10, currency: "USD" },
  { id: 2, description: "Spotify Premium", amount: 999, currency: "INR" },
  { id: 3, description: "Uber Ride", amount: 20, currency: "GBP" },
  { id: 4, description: "Flipkart Order", amount: 2000, currency: "INR" },
  { id: 5, description: "Shell Gas", amount: 30, currency: "USD" },
];

// Simplified categorization logic for illustration
const keywordRules: { [key: string]: string[] } = {
  Food: ["mcdonald", "burger", "restaurant", "cafe", "starbucks"],
  Transport: ["uber", "lyft", "taxi", "bus", "train", "shell gas"],
  Shopping: ["amazon", "walmart", "ebay", "flipkart"],
  Entertainment: ["netflix", "spotify", "movie", "cinema", "games"],
  Utilities: ["electricity", "gas bill", "internet", "water"],
};
const userRules: { [key: string]: string } = {
  "Spotify Premium": "Entertainment",
  "Shell Gas": "Transport",
};
const fxRatesStatic: { [key: string]: number } = { USD: 1, EUR: 1.1, INR: 0.012, GBP: 1.25 };

function getCategoryIllustrative(description: string) {
  const lowerDesc = description.toLowerCase();
  for (const rule in userRules) {
    if (lowerDesc.includes(rule.toLowerCase())) return userRules[rule];
  }
  for (const category in keywordRules) {
    for (const keyword of keywordRules[category]) {
      if (lowerDesc.includes(keyword)) return category;
    }
  }
  return "Uncategorized";
}


interface SavingsGoal {
    name: string;
    targetAmount: number;
    targetCurrency: string;
    savedAmount: number;
    savedCurrency: string;
}

interface User {
  name?: string;
  email?: string;
  picture?: string;
}

function PersonalFinanceContent() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  const [fxRates, setFxRates] = useState<{[key: string]: number}>({});
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [budget, setBudget] = useState<number>(1000);
  const [convertedBudgets, setConvertedBudgets] = useState<{[key: string]: string}>({});
  const [fetchingRates, setFetchingRates] = useState(false);
  const { toast } = useToast();

  const [emailForAlerts, setEmailForAlerts] = useState("");
  const [emailSpendingAlertsEnabled, setEmailSpendingAlertsEnabled] = useState(true);
  const [emailCurrencySpikeAlertsEnabled, setEmailCurrencySpikeAlertsEnabled] = useState(true);

  const [categorizedTransactions, setCategorizedTransactions] = useState<any[]>([]);
  const [categorizingLoading, setCategorizingLoading] = useState(false);

  const [activeGoal, setActiveGoal] = useState<SavingsGoal | null>(null);
  const [goalNameInput, setGoalNameInput] = useState('');
  const [targetAmountInput, setTargetAmountInput] = useState('');
  const [targetCurrencyInput, setTargetCurrencyInput] = useState('USD');
  const [savedAmountInput, setSavedAmountInput] = useState('');
  const [savedCurrencyInput, setSavedCurrencyInput] = useState('USD');
  const [goalProgress, setGoalProgress] = useState(0);
  const [convertedSavedAmountDisplay, setConvertedSavedAmountDisplay] = useState<number | null>(null);
  const [savingsFxLoading, setSavingsFxLoading] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(true);

  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const form = useForm<any>(); 

  useEffect(() => {
    const error = searchParams.get('error');
    if (error) {
      let friendlyMessage = "Login failed. Please try again.";
      if (error === 'GoogleAuthFailed') friendlyMessage = "Google Authentication Failed. Please check your connection or try again later.";
      if (error === 'MissingUserInfo') friendlyMessage = "Could not retrieve all user information from Google.";
      if (error === 'GoogleCallbackError') friendlyMessage = "An error occurred during the Google login process.";
      if (error === 'MissingAuthCode') friendlyMessage = "Authentication failed: Authorization code missing.";
        
      toast({ title: "Login Error", description: friendlyMessage, variant: "destructive"});
      router.replace('/personal-finance', { scroll: false }); 
    }
  }, [searchParams, router, toast]);

  useEffect(() => {
    async function fetchUser() {
      setAuthLoading(true);
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          setIsLoggedIn(true);
          if(data.email) setEmailForAlerts(data.email);
        } else {
          setUser(null);
          setIsLoggedIn(false);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
        setUser(null);
        setIsLoggedIn(false);
      } finally {
        setAuthLoading(false);
      }
    }
    fetchUser();
  }, []);


  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/login'; // Use new login API route
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    try {
      await fetch('/api/auth/logout');
      setUser(null);
      setIsLoggedIn(false);
      // Do not reset emailForAlerts to allow users to set it even if not logged in
      toast({ title: "Logged Out", description: "You have been logged out." });
    } catch (error) {
      toast({ title: "Logout Error", description: "Failed to log out." , variant: "destructive"});
    } finally {
      setAuthLoading(false);
    }
  };


  const handleSetGoal = async () => {
    const targetAmountNum = parseFloat(targetAmountInput);
    const savedAmountNum = parseFloat(savedAmountInput);

    if (!goalNameInput.trim()) {
        toast({ title: "Validation Error", description: "Goal name is required.", variant: "destructive" });
        return;
    }
    if (isNaN(targetAmountNum) || targetAmountNum <= 0) {
        toast({ title: "Validation Error", description: "Target amount must be a positive number.", variant: "destructive" });
        return;
    }
     if (isNaN(savedAmountNum) || savedAmountNum < 0) {
        toast({ title: "Validation Error", description: "Saved amount must be a non-negative number.", variant: "destructive" });
        return;
    }
    if (!targetCurrencyInput || !savedCurrencyInput) {
        toast({ title: "Validation Error", description: "Please select currencies for target and saved amounts.", variant: "destructive" });
        return;
    }


    const newGoal: SavingsGoal = {
        name: goalNameInput,
        targetAmount: targetAmountNum,
        targetCurrency: targetCurrencyInput,
        savedAmount: savedAmountNum,
        savedCurrency: savedCurrencyInput,
    };
    setActiveGoal(newGoal);
    setIsEditingGoal(false);
    toast({ title: "Savings Goal Set!", description: `Tracking "${newGoal.name}".`, variant: "default", action: <CheckCircle className="text-green-500"/> });
  };

  const calculateAndUpdateProgress = useCallback(async () => {
    if (!activeGoal) {
      setGoalProgress(0);
      setConvertedSavedAmountDisplay(null);
      return;
    }

    setSavingsFxLoading(true);
    let finalSavedAmountInTargetCurrency = activeGoal.savedAmount;

    if (activeGoal.savedCurrency !== activeGoal.targetCurrency) {
      try {
        const ratesData = await getLatestRates(activeGoal.savedCurrency, activeGoal.targetCurrency);
        if (ratesData && ratesData.rates && ratesData.rates[activeGoal.targetCurrency]) {
          const rate = ratesData.rates[activeGoal.targetCurrency];
          finalSavedAmountInTargetCurrency = activeGoal.savedAmount * rate;
          setConvertedSavedAmountDisplay(finalSavedAmountInTargetCurrency);
        } else {
          throw new Error('Could not fetch conversion rate for savings goal.');
        }
      } catch (err) {
        console.error("Error converting saved amount for goal:", err);
        toast({ title: "FX Error for Goal", description: (err as Error).message, variant: "destructive" });
        setSavingsFxLoading(false);
        setConvertedSavedAmountDisplay(null); 
        if (activeGoal.savedAmount > 0 && activeGoal.targetAmount > 0 && activeGoal.savedCurrency === activeGoal.targetCurrency) {
             setGoalProgress(Math.min(100, (activeGoal.savedAmount / activeGoal.targetAmount) * 100));
        } else {
            setGoalProgress(0); 
        }
        return;
      }
    } else {
        setConvertedSavedAmountDisplay(null); 
    }
    
    if (activeGoal.targetAmount > 0) {
      const progress = (finalSavedAmountInTargetCurrency / activeGoal.targetAmount) * 100;
      setGoalProgress(Math.min(100, Math.max(0, progress))); 
    } else {
      setGoalProgress(0);
    }
    setSavingsFxLoading(false);
  }, [activeGoal, toast]);

  useEffect(() => {
    if (activeGoal && !isEditingGoal) {
      calculateAndUpdateProgress();
    }
  }, [activeGoal, isEditingGoal, calculateAndUpdateProgress]);

  const handleEditGoal = () => {
    if (activeGoal) {
      setGoalNameInput(activeGoal.name);
      setTargetAmountInput(activeGoal.targetAmount.toString());
      setTargetCurrencyInput(activeGoal.targetCurrency);
      setSavedAmountInput(activeGoal.savedAmount.toString());
      setSavedCurrencyInput(activeGoal.savedCurrency);
    }
    setIsEditingGoal(true);
  };

  const handleClearGoal = () => {
    setActiveGoal(null);
    setGoalNameInput('');
    setTargetAmountInput('');
    setSavedAmountInput('');
    setGoalProgress(0);
    setConvertedSavedAmountDisplay(null);
    setIsEditingGoal(true);
    toast({ title: "Savings Goal Cleared" });
  };


  const handleIllustrativeCategorize = () => {
    setCategorizingLoading(true);
    setTimeout(() => { 
      const categorized = sampleCategorizationTransactions.map((txn) => {
        const category = getCategoryIllustrative(txn.description);
        const fxRate = fxRatesStatic[txn.currency] || 1; 
        const normalizedAmount = txn.amount * fxRate;
        return {
          ...txn,
          category,
          normalizedAmount,
          normalizedCurrency: "USD", 
        };
      });
      setCategorizedTransactions(categorized);
      setCategorizingLoading(false);
      toast({ title: "Transactions Categorized (Illustrative)", description: "Sample transactions have been processed." });
    }, 1000);
  };

  const handleSaveEmailPreferences = () => {
    console.log("Saving email preferences:", {
      email: emailForAlerts,
      spendingAlerts: emailSpendingAlertsEnabled,
      currencySpikeAlerts: emailCurrencySpikeAlertsEnabled,
    });
    toast({
      title: "Email Preferences Updated (Simulated)",
      description: "Your email notification settings have been saved.",
      variant: "default", action: <CheckCircle className="text-green-500" />
    });
  };

  const features = [
    {
      title: "Budget Tracking &amp; FX Rates",
      description: "Set and track budgets for multiple currencies with real-time FX rates.",
      icon: Wallet,
      details: "API: Frankfurter.app. Store budgets, fetch live FX rates, convert dynamically.",
      implemented: true,
      content: (
        <div className="space-y-3 pt-2">
            <FormItem>
                <FormLabel htmlFor="baseCurrencyBudget" className="text-xs text-muted-foreground">Base Currency for Budget</FormLabel>
                <CurrencySelector
                    currencies={currencies}
                    value={baseCurrency}
                    onChange={setBaseCurrency}
                    disabled={loadingCurrencies || fetchingRates}
                />
            </FormItem>
             <FormItem>
                <FormLabel htmlFor="budgetValue" className="text-xs text-muted-foreground">Set Your Budget ({getCurrencyDetails(baseCurrency)?.symbol || baseCurrency})</FormLabel>
                <Input
                    id="budgetValue"
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
                    className="text-sm"
                    disabled={fetchingRates}
                />
            </FormItem>
            {fetchingRates && <div className="flex items-center text-xs text-accent"><Loader2 size={14} className="animate-spin mr-1.5"/>Fetching rates...</div>}
            {!fetchingRates && Object.keys(convertedBudgets).length > 0 && (
              <>
                <p className="text-xs text-muted-foreground mt-1">Converted Budgets:</p>
                <ScrollArea className="h-24 text-xs text-foreground border rounded-md p-2 bg-background/30">
                {Object.entries(convertedBudgets).map(([currency, amount]) => {
                    const details = getCurrencyDetails(currency);
                    return (
                        <div key={currency} className="flex justify-between items-center py-0.5">
                            <span>{details?.symbol || ''}{currency}:</span>
                            <span className="font-medium">{amount}</span>
                        </div>
                    )
                })}
                </ScrollArea>
              </>
            )}
            {!fetchingRates && Object.keys(convertedBudgets).length === 0 && baseCurrency && !loadingCurrencies && (
                <p className="text-xs text-muted-foreground/70 italic mt-1">No other currencies available for conversion or rates could not be fetched.</p>
            )}
        </div>
      )
    },
    {
      title: "Expense Analytics",
      description: "Visualize where your money goes — in any currency.",
      icon: PieChart,
      details: "Tech: Recharts. Store categorized expenses by currency, display charts.",
      implemented: true,
      isChart: true,
    },
    {
      title: "Smart Alerts",
      description: "Get notified about unusual spending or currency spikes.",
      icon: Bell,
      details: "Logic: User-defined thresholds, scheduled jobs. Notifications: Email/In-app.",
      implemented: true,
      content: (
        <div className="space-y-4 pt-2">
          <FormItem>
            <FormLabel htmlFor="spendingThresholdAlert" className="text-xs text-muted-foreground">
              Spending Alert Threshold ({getCurrencyDetails(baseCurrency)?.symbol || baseCurrency})
            </FormLabel>
            <FormControl>
                <Input id="spendingThresholdAlert" type="number" placeholder="e.g., 100" className="text-sm mt-1" />
            </FormControl>
          </FormItem>
          <FormItem>
            <FormLabel htmlFor="currencySpikeAlert" className="text-xs text-muted-foreground">
              Currency Spike Alert (%)
            </FormLabel>
            <FormControl>
                <Input id="currencySpikeAlert" type="number" placeholder="e.g., 5" className="text-sm mt-1" />
            </FormControl>
          </FormItem>

          <div className="pt-1">
            <h4 className="text-xs font-medium text-muted-foreground mb-1.5">In-App Notification Methods:</h4>
            <div className="flex items-center space-x-2">
              <Checkbox id="inAppNotificationsAlert" defaultChecked />
              <FormLabel htmlFor="inAppNotificationsAlert" className="text-xs font-normal text-foreground cursor-pointer">Pop-up / Toast</FormLabel>
            </div>
          </div>

          <div className="pt-2 border-t mt-3 space-y-3">
            <h4 className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center">
                <Mail size={14} className="mr-1.5 text-muted-foreground"/> Email Notification Preferences:
            </h4>
            <FormItem>
              <FormLabel htmlFor="emailForAlertsInput" className="text-xs text-muted-foreground">
                Notification Email Address
              </FormLabel>
              <FormControl>
                <Input
                    id="emailForAlertsInput"
                    type="email"
                    placeholder="your.email@example.com"
                    className="text-sm mt-1"
                    value={emailForAlerts}
                    onChange={(e) => setEmailForAlerts(e.target.value)}
                    disabled={isLoggedIn}
                />
              </FormControl>
            </FormItem>
            <div className="flex items-center space-x-2 mt-1.5">
              <Checkbox
                id="emailSpendingAlerts"
                checked={emailSpendingAlertsEnabled}
                onCheckedChange={(checked) => setEmailSpendingAlertsEnabled(Boolean(checked))}
              />
              <FormLabel htmlFor="emailSpendingAlerts" className="text-xs font-normal text-foreground cursor-pointer">
                Email for Spending Alerts
              </FormLabel>
            </div>
            <div className="flex items-center space-x-2 mt-1.5">
              <Checkbox
                id="emailCurrencySpikeAlerts"
                checked={emailCurrencySpikeAlertsEnabled}
                onCheckedChange={(checked) => setEmailCurrencySpikeAlertsEnabled(Boolean(checked))}
              />
              <FormLabel htmlFor="emailCurrencySpikeAlerts" className="text-xs font-normal text-foreground cursor-pointer">
                Email for Currency Spike Alerts
              </FormLabel>
            </div>
            <Button onClick={handleSaveEmailPreferences} size="sm" variant="outline" className="mt-2 w-full sm:w-auto text-xs">
              Save Email Preferences
            </Button>
          </div>
          <p className="text-xs text-muted-foreground/70 italic pt-1">(Alert settings are illustrative and not fully functional without a backend.)</p>
        </div>
      )
    },
    {
      title: "Transaction Categorization",
      description: "Automatically categorize transactions, aware of currency differences.",
      icon: ReceiptText,
      details: "Tech: Regex/keyword detection or ML services. Store user-specific rules.",
      implemented: true, 
      content: (
        <div className="space-y-3 pt-2">
          <Button onClick={handleIllustrativeCategorize} disabled={categorizingLoading} size="sm" className="w-full sm:w-auto text-xs bg-primary hover:bg-primary/90 text-primary-foreground">
            {categorizingLoading ? <Loader2 size={14} className="mr-1.5 animate-spin"/> : <ReceiptText size={14} className="mr-1.5"/>}
            {categorizingLoading ? "Categorizing..." : "Categorize Sample Transactions"}
          </Button>
          {categorizedTransactions.length > 0 && (
            <ScrollArea className="h-48 mt-2 border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Description</TableHead>
                    <TableHead className="text-xs text-right">Amount</TableHead>
                    <TableHead className="text-xs">Currency</TableHead>
                    <TableHead className="text-xs">Category</TableHead>
                    <TableHead className="text-xs text-right">USD (Norm.)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categorizedTransactions.map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell className="text-xs font-medium">{txn.description}</TableCell>
                      <TableCell className="text-xs text-right">{txn.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-xs">{txn.currency}</TableCell>
                      <TableCell className="text-xs">{txn.category}</TableCell>
                      <TableCell className="text-xs text-right">${txn.normalizedAmount.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
           <p className="text-xs text-muted-foreground/70 italic pt-1">(This is an illustrative example. Full backend integration is required for live data.)</p>
        </div>
      )
    },
    {
      title: "Savings Goals",
      description: "Set and track monthly savings goals with FX adjustments.",
      icon: Target,
      details: "Database: User-defined goals, adjust with FX rates, show progress.",
      implemented: true,
      content: (
        <div className="space-y-3 pt-2">
          {isEditingGoal || !activeGoal ? (
            <div className="space-y-3 p-3 bg-muted/30 rounded-md border">
              <h4 className="text-sm font-medium text-primary">{activeGoal ? "Edit Savings Goal" : "Set a New Savings Goal"}</h4>
              <FormItem>
                <FormLabel htmlFor="goalName" className="text-xs text-muted-foreground">Goal Name</FormLabel>
                <FormControl>
                    <Input id="goalName" value={goalNameInput} onChange={(e) => setGoalNameInput(e.target.value)} placeholder="e.g., Vacation Fund" className="text-sm mt-1" />
                </FormControl>
              </FormItem>
              <div className="grid grid-cols-2 gap-2">
                <FormItem>
                  <FormLabel htmlFor="targetAmountGoal" className="text-xs text-muted-foreground">Target Amount</FormLabel>
                  <FormControl>
                    <Input id="targetAmountGoal" type="number" value={targetAmountInput} onChange={(e) => setTargetAmountInput(e.target.value)} placeholder="e.g., 1000" className="text-sm mt-1" />
                  </FormControl>
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="targetCurrencyGoal" className="text-xs text-muted-foreground">Target Currency</FormLabel>
                  <CurrencySelector currencies={currencies} value={targetCurrencyInput} onChange={setTargetCurrencyInput} disabled={loadingCurrencies} />
                </FormItem>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FormItem>
                  <FormLabel htmlFor="savedAmountGoal" className="text-xs text-muted-foreground">Currently Saved</FormLabel>
                  <FormControl>
                    <Input id="savedAmountGoal" type="number" value={savedAmountInput} onChange={(e) => setSavedAmountInput(e.target.value)} placeholder="e.g., 100" className="text-sm mt-1" />
                  </FormControl>
                </FormItem>
                <FormItem>
                  <FormLabel htmlFor="savedCurrencyGoal" className="text-xs text-muted-foreground">Saved Currency</FormLabel>
                  <CurrencySelector currencies={currencies} value={savedCurrencyInput} onChange={setSavedCurrencyInput} disabled={loadingCurrencies} />
                </FormItem>
              </div>
              <Button onClick={handleSetGoal} size="sm" className="w-full sm:w-auto text-xs bg-primary hover:bg-primary/90 text-primary-foreground">
                <Coins size={14} className="mr-1.5"/> {activeGoal ? "Update Goal" : "Set Goal"}
              </Button>
            </div>
          ) : (
            <div className="space-y-2 p-3 bg-secondary/30 rounded-md shadow-sm border">
              <div className="flex justify-between items-start mb-1">
                <h4 className="text-md font-semibold text-primary flex items-center"><Target size={18} className="mr-2"/>{activeGoal.name}</h4>
                <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={handleEditGoal} className="h-7 w-7 text-muted-foreground hover:text-primary">
                        <Edit3 size={14}/>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={handleClearGoal} className="h-7 w-7 text-destructive hover:bg-destructive/10">
                        <XCircle size={14}/>
                    </Button>
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground">
                Target: <span className="font-medium text-foreground">{activeGoal.targetAmount.toLocaleString()} {getCurrencyDetails(activeGoal.targetCurrency)?.symbol || ''}{activeGoal.targetCurrency}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Saved: <span className="font-medium text-foreground">{activeGoal.savedAmount.toLocaleString()} {getCurrencyDetails(activeGoal.savedCurrency)?.symbol || ''}{activeGoal.savedCurrency}</span>
              </p>
              {convertedSavedAmountDisplay !== null && activeGoal.savedCurrency !== activeGoal.targetCurrency && (
                 <p className="text-xs text-accent italic">
                    Approx. <span className="font-medium">{convertedSavedAmountDisplay.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits: 2})} {getCurrencyDetails(activeGoal.targetCurrency)?.symbol || ''}{activeGoal.targetCurrency}</span>
                 </p>
              )}

              {savingsFxLoading ? (
                <div className="flex items-center text-xs text-muted-foreground py-2">
                  <Loader2 size={14} className="animate-spin mr-2" /> Calculating progress...
                </div>
              ) : (
                <>
                  <Progress value={goalProgress} className="h-3 [&gt;div]:bg-accent mt-1.5" />
                  <p className="text-xs text-right font-medium text-accent">{goalProgress.toFixed(1)}% Reached</p>
                </>
              )}
            </div>
          )}
          <p className="text-xs text-muted-foreground/70 italic pt-1">(Savings goal data is stored locally for this demo.)</p>
        </div>
      )
    },
    {
      title: "Secure Data &amp; Privacy",
      description: "Your financial data is protected with robust security measures.",
      icon: ShieldCheck,
      details: "Tech: Real Google OAuth 2.0 via Next.js API routes, JWT (HttpOnly Cookie), HTTPS. Data privacy and security are paramount.",
      implemented: true,
      content: (
        <div className="space-y-3 pt-2">
          {authLoading ? (
             <div className="flex items-center justify-center p-4">
                <Loader2 size={24} className="animate-spin text-accent" />
             </div>
          ) : isLoggedIn && user ? (
            <div className="text-center space-y-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-500/30 shadow-sm">
              <Avatar className="h-16 w-16 mx-auto mb-2">
                <AvatarImage src={user.picture} alt={user.name || 'User avatar'} />
                <AvatarFallback>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
              </Avatar>
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                Logged in as: {user.name}
              </p>
              {user.email && <p className="text-xs text-muted-foreground">{user.email}</p>}
              <Button asChild variant="link" size="sm" className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 p-0 h-auto">
                <a href="https://myaccount.google.com/?utm_source=sign_in_no_continue&amp;pli=1" target="_blank" rel="noopener noreferrer" className="inline-flex items-center">
                  Manage Google Account <ExternalLink size={12} className="ml-1"/>
                </a>
              </Button>
              <Button onClick={handleLogout} variant="outline" size="sm" className="w-full text-xs mt-2" disabled={authLoading}>
                {authLoading ? <Loader2 size={14} className="animate-spin mr-1.5"/> : <LogOut size={14} className="mr-1.5"/>} 
                Logout
              </Button>
            </div>
          ) : (
             <Button 
                onClick={handleGoogleLogin} 
                variant="default" 
                className="w-full text-primary-foreground bg-primary hover:bg-primary/90"
                disabled={authLoading}
            >
              {authLoading ? <Loader2 size={16} className="animate-spin mr-2"/> : <LogIn size={16} className="mr-2"/>} 
              Login with Google
            </Button>
          )}
          <p className="text-xs text-muted-foreground pt-1">
            User authentication via Google OAuth 2.0. Secure data transmission (JWT in HttpOnly Cookie &amp; HTTPS).
          </p>
           <p className="text-xs text-muted-foreground/70 italic pt-1">
            (Real Google Login via Next.js API routes. Token stored in HttpOnly cookie.)
          </p>
        </div>
      )
    },
  ];


  useEffect(() => {
    async function fetchFxRates() {
      if (!baseCurrency || currencies.length === 0) return;
      setFetchingRates(true);
      try {
        const allOtherCurrencies = currencies.filter(c => c.code !== baseCurrency).map(c => c.code);
        if (allOtherCurrencies.length > 0) {
            const response = await getLatestRates(baseCurrency, allOtherCurrencies);
            if (response && response.rates) {
                 setFxRates(response.rates);
            } else {
                console.error("No rates data received from API");
                setFxRates({});
            }
        } else {
            setFxRates({});
        }
      } catch (error) {
        console.error("Error fetching FX rates:", error);
        setFxRates({});
        toast({
            title: "FX Rate Error",
            description: `Could not fetch exchange rates for ${baseCurrency}.`,
            variant: "destructive",
        });
      } finally {
        setFetchingRates(false);
      }
    }
    if (currencies.length > 0) { 
        fetchFxRates();
    }
  }, [baseCurrency, currencies, toast]);

  useEffect(() => {
    const updatedBudgets: {[key: string]: string} = {};
    if (Object.keys(fxRates).length > 0 && budget > 0) {
        Object.entries(fxRates).forEach(([currency, rate]) => {
          if (rate) { 
             updatedBudgets[currency] = (budget * rate).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
          }
        });
    }
    setConvertedBudgets(updatedBudgets);
  }, [fxRates, budget]);

  useEffect(() => {
    if (currencies.length > 0) {
        if (!targetCurrencyInput || !currencies.find(c => c.code === targetCurrencyInput)) {
          setTargetCurrencyInput(currencies.find(c=>c.code === "USD")?.code || currencies[0]?.code || '');
        }
        if (!savedCurrencyInput || !currencies.find(c => c.code === savedCurrencyInput)) {
          setSavedCurrencyInput(currencies.find(c=>c.code === "USD")?.code || currencies[0]?.code || '');
        }
    }
  }, [currencies, targetCurrencyInput, savedCurrencyInput]);


  return (
    <Form {...form}>
      <section className="p-4 md:p-6 bg-card rounded-2xl shadow-xl max-w-5xl mx-auto border">
        <header className="text-center mb-10">
          <div className="relative w-full h-56 md:h-72 mb-6 rounded-lg overflow-hidden shadow-lg group">
              <Image
                  data-ai-hint="finance planning"
                  src="https://picsum.photos/seed/personalFinanceMain/1200/400"
                  alt="Personal Finance Integration Illustration"
                  fill
                  style={{objectFit: "cover"}}
                  className="brightness-75 group-hover:brightness-90 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent flex flex-col items-center justify-end p-6 md:p-8">
                  <Wallet className="h-14 w-14 md:h-20 md:w-20 text-accent mb-3 drop-shadow-lg" />
                  <h1 className="text-3xl md:text-5xl font-bold text-white drop-shadow-md mb-2">Personal Finance Hub</h1>
                  <p className="text-md md:text-xl text-gray-200 drop-shadow-sm max-w-3xl text-center">
                  Track your spending and savings across different currencies. Easily monitor multi-currency transactions and get better insights into your global finances — all in one place.
                  </p>
              </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {features.map((feature) => (
            <Card key={feature.title} className={`shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col ${feature.implemented ? 'border-accent/60 ring-1 ring-accent/30' : 'border-border/70'}`}>
              {!feature.isChart && (
                <CardHeader className="pb-3 bg-card/50 dark:bg-card/20 border-b">
                  <CardTitle className="text-lg font-semibold text-primary flex items-center">
                    <feature.icon size={22} className="text-accent mr-3 flex-shrink-0" />
                    {feature.title}
                    <div className="ml-auto pl-2">
                      {feature.implemented ? <CheckCircle size={18} className="text-green-500" title="Implemented"/> : <Construction size={18} className="text-yellow-500" title="Under Development"/>}
                    </div>
                  </CardTitle>
                </CardHeader>
              )}
              {feature.isChart ? (
                  <ExpenseAnalytics expenses={sampleExpenses} baseCurrency={baseCurrency} />
              ) : (
                <CardContent className="flex-grow space-y-3 p-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>

                  {feature.implemented && feature.content && (
                      <div className="mt-3 pt-3 border-t border-dashed">
                          {feature.content}
                      </div>
                  )}

                  {!feature.implemented && (
                      <div className="mt-3 p-3 bg-muted/50 rounded-md text-center text-sm text-muted-foreground italic border border-dashed">
                          <Construction size={18} className="inline-block mr-2 text-primary" /> Feature under development.
                          {feature.content && feature.content}
                      </div>
                  )}
                </CardContent>
              )}
              {!feature.isChart && (
                  <CardFooter className="p-3 text-xs text-muted-foreground/80 italic border-t bg-muted/20">
                      {feature.details}
                  </CardFooter>
              )}
            </Card>
          ))}
        </div>

        <Card className="mt-8 mb-10 p-6 bg-accent/10 rounded-lg border border-accent/30 text-center shadow-md">
          <CardHeader className="p-0 mb-2">
              <TrendingUp className="h-10 w-10 text-accent mx-auto mb-2" />
              <CardTitle className="text-xl font-semibold text-accent">User Benefits</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
              <p className="text-md italic text-accent-foreground/90 max-w-prose mx-auto">
              “Never worry about exchange rates again. Track your USD spending in Japan or your EUR savings in India with real-time FX-adjusted insights.”
              </p>
          </CardContent>
        </Card>


        <Card className="bg-secondary/30 p-6 rounded-xl shadow-inner mb-10 border border-secondary">
          <CardHeader className="p-0 pb-4 items-center text-center">
              <FileSpreadsheet className="h-10 w-10 text-primary mx-auto mb-3" />
              <CardTitle className="text-2xl text-primary">🚀 More Integrations Planned!</CardTitle>
          </CardHeader>
          <CardContent className="p-0 text-center">
              <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              We aim to connect with popular tools like Mint, YNAB, and PocketGuard.
              Sign up for updates on new integrations!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input type="email" placeholder="Enter your email for updates" className="flex-1 text-sm" aria-label="Email for updates"/>
              <Button disabled className="bg-accent hover:bg-accent/90 text-accent-foreground">Notify Me</Button>
              </div>
              <p className="text-xs text-muted-foreground text-center pt-2">
                  (This form is a placeholder and not functional yet.)
              </p>
          </CardContent>
        </Card>

        <Card className="p-6 rounded-xl shadow-md border">
          <CardHeader className="p-0 pb-3">
              <CardTitle className="text-xl text-primary">🔧 Development Progress</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
              <ul className="text-sm text-muted-foreground space-y-1.5">
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Feature Planning &amp; Design</li>
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Core API Integration Strategy (Frankfurter)</li>
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Budget Tracking &amp; FX Implemented</li>
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Expense Analytics Chart Implemented</li>
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Smart Alerts UI &amp; Logic (In-App &amp; Email Config) Added</li>
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Transaction Categorization (Illustrative UI)</li>
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Savings Goals (UI Implemented with Local State)</li>
              <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Security &amp; Data Privacy Measures (Real Google Login Implemented)</li>
              <li className="flex items-center text-yellow-600"><Construction size={16} className="mr-2"/> Beta Launch (Pending)</li>
              </ul>
              <Progress value={88} className="mt-4 h-2.5 [&gt;div]:bg-gradient-to-r [&gt;div]:from-primary [&gt;div]:to-accent" />
              <p className="text-xs text-muted-foreground text-center pt-2">
                  (All core features prototyped. Beta launch pending further development and testing.)
              </p>
          </CardContent>
        </Card>
      </section>
    </Form>
  );
}

export function PersonalFinancePlaceholder() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-accent" /> 
        <p className="ml-3 text-muted-foreground">Loading Personal Finance Hub...</p>
      </div>
    }>
      <PersonalFinanceContent />
    </Suspense>
  )
}
