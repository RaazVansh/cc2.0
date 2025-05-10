
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Wallet, PieChart, Bell, ReceiptText, Target, Construction, Lock, CheckCircle, AlertCircle, Mail, FileSpreadsheet, ShieldCheck, Coins, Edit3, XCircle, TrendingUp, Loader2, LogIn, LogOut, ExternalLink } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useCallback } from "react";
import { useCurrencies } from "@/hooks/use-currencies";
import { getLatestRates } from "@/lib/frankfurter";
import { CurrencySelector } from "@/components/currency/currency-selector";
import { ScrollArea } from "@/components/ui/scroll-area";
import ExpenseAnalytics from "./expense-analytics";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter, useSearchParams } from 'next/navigation';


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

const GOOGLE_AUTH_URL = '/api/auth/google'; 

export function PersonalFinancePlaceholder() {
  const { currencies, loading: loadingCurrencies, error: errorCurrencies, getCurrencyDetails } = useCurrencies();
  const [fxRates, setFxRates] = useState<{[key: string]: number}>({});
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [budget, setBudget] = useState<number>(1000);
  const [convertedBudgets, setConvertedBudgets] = useState<{[key: string]: string}>({});
  const [fetchingRates, setFetchingRates] = useState(false);
  const { toast } = useToast();

  const [emailForAlerts, setEmailForAlerts] = useState("user@example.com");
  const [emailSpendingAlertsEnabled, setEmailSpendingAlertsEnabled] = useState(true);
  const [emailCurrencySpikeAlertsEnabled, setEmailCurrencySpikeAlertsEnabled] = useState(true);

  const [categorizedTransactions, setCategorizedTransactions] = useState<any[]>([]);
  const [categorizingLoading, setCategorizingLoading] = useState(false);

  // Savings Goal State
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

  // Real Google Login State
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);


  useEffect(() => {
    const storedToken = localStorage.getItem('jwtToken');
    const storedUserName = localStorage.getItem('userName');
    if (storedToken && storedUserName) {
      setIsLoggedIn(true);
      setUserName(storedUserName);
    }

    const tokenFromUrl = searchParams.get('token');
    const userNameFromUrl = searchParams.get('userName'); 
    const errorFromUrl = searchParams.get('error');

    if (tokenFromUrl) {
      localStorage.setItem('jwtToken', tokenFromUrl);
      setIsLoggedIn(true);
      if (userNameFromUrl) {
        localStorage.setItem('userName', userNameFromUrl);
        setUserName(userNameFromUrl);
      } else {
        const decodedUserName = "User"; 
        localStorage.setItem('userName', decodedUserName);
        setUserName(decodedUserName);
      }
      toast({ title: "Logged In Successfully!", description: `Welcome, ${userNameFromUrl || "User"}!` });
      router.replace('/personal-finance', { scroll: false }); 
    } else if (errorFromUrl) {
        let friendlyMessage = "Login failed. Please try again.";
        if (errorFromUrl === 'GoogleAuthFailed') friendlyMessage = "Google Authentication Failed. Please check your connection or try again later.";
        if (errorFromUrl === 'MissingUserInfo') friendlyMessage = "Could not retrieve all user information from Google.";
        if (errorFromUrl === 'GoogleCallbackError') friendlyMessage = "An error occurred during the Google login process.";
        
        toast({ title: "Login Error", description: friendlyMessage, variant: "destructive"});
        router.replace('/personal-finance', { scroll: false }); // Clean URL
    }
  }, [searchParams, router, toast]);


  const handleGoogleLogin = () => {
    window.location.href = GOOGLE_AUTH_URL;
  };

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userName');
    setIsLoggedIn(false);
    setUserName(null);
    router.replace('/personal-finance', { scroll: false }); 
    toast({ title: "Logged Out", description: "You have been logged out." });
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
    toast({ title: "Savings Goal Set!", description: `Tracking "${newGoal.name}".` });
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
    });
  };

  const features = [
    {
      title: "Budget Tracking & FX Rates",
      description: "Set and track budgets for multiple currencies with real-time FX rates.",
      icon: <Wallet size={20} className="text-accent mr-2" />,
      details: "API: Frankfurter.app. Store budgets, fetch live FX rates, convert dynamically.",
      implemented: true,
      content: (
        <div className="space-y-2 pt-2 border-t mt-2">
            <Label htmlFor="baseCurrencyBudget" className="text-xs text-muted-foreground">Base Currency for Budget</Label>
            <CurrencySelector
                currencies={currencies}
                value={baseCurrency}
                onChange={setBaseCurrency}
                disabled={loadingCurrencies || fetchingRates}
              />
            <Label htmlFor="budgetValue" className="text-xs text-muted-foreground">Set Your Budget ({getCurrencyDetails(baseCurrency)?.symbol || baseCurrency})</Label>
            <Input
                id="budgetValue"
                type="number"
                value={budget}
                onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
                className="text-sm"
                disabled={fetchingRates}
            />
            {fetchingRates && <p className="text-xs text-accent">Fetching rates...</p>}
            {!fetchingRates && Object.keys(convertedBudgets).length > 0 && (
              <>
                <p className="text-xs text-muted-foreground mt-1">Converted Budgets:</p>
                <ScrollArea className="h-24 text-xs text-foreground border rounded-md p-2 bg-background/30">
                {Object.entries(convertedBudgets).map(([currency, amount]) => {
                    const details = getCurrencyDetails(currency);
                    return (
                        <div key={currency} className="flex justify-between items-center py-0.5">
                            <span>{details?.symbol || ''}{currency}:</span>
                            <span>{amount}</span>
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
      icon: <PieChart size={20} className="text-accent mr-2" />,
      details: "Tech: Recharts. Store categorized expenses by currency, display charts.",
      implemented: true,
      isChart: true,
    },
    {
      title: "Smart Alerts",
      description: "Get notified about unusual spending or currency spikes.",
      icon: <Bell size={20} className="text-accent mr-2" />,
      details: "Logic: User-defined thresholds, scheduled jobs. Notifications: Email/In-app.",
      implemented: true,
      content: (
        <div className="space-y-3 pt-2 border-t mt-2">
          <div>
            <Label htmlFor="spendingThresholdAlert" className="text-xs text-muted-foreground">
              Spending Alert Threshold ({getCurrencyDetails(baseCurrency)?.symbol || baseCurrency})
            </Label>
            <Input id="spendingThresholdAlert" type="number" placeholder="e.g., 100" className="text-sm mt-1" />
          </div>
          <div>
            <Label htmlFor="currencySpikeAlert" className="text-xs text-muted-foreground">
              Currency Spike Alert (%)
            </Label>
            <Input id="currencySpikeAlert" type="number" placeholder="e.g., 5" className="text-sm mt-1" />
          </div>

          <div className="pt-1">
            <h4 className="text-xs font-medium text-muted-foreground mb-1">In-App Notification Methods:</h4>
            <div className="flex items-center space-x-2">
              <Checkbox id="inAppNotificationsAlert" defaultChecked />
              <Label htmlFor="inAppNotificationsAlert" className="text-xs font-normal text-foreground cursor-pointer">Pop-up / Toast</Label>
            </div>
          </div>

          <div className="pt-2 border-t mt-3 space-y-2">
            <h4 className="text-xs font-medium text-muted-foreground mb-1 flex items-center">
                <Mail size={14} className="mr-1.5 text-muted-foreground"/> Email Notification Preferences:
            </h4>
            <div>
              <Label htmlFor="emailForAlertsInput" className="text-xs text-muted-foreground">
                Notification Email Address
              </Label>
              <Input
                id="emailForAlertsInput"
                type="email"
                placeholder="your.email@example.com"
                className="text-sm mt-1"
                value={emailForAlerts}
                onChange={(e) => setEmailForAlerts(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <Checkbox
                id="emailSpendingAlerts"
                checked={emailSpendingAlertsEnabled}
                onCheckedChange={(checked) => setEmailSpendingAlertsEnabled(Boolean(checked))}
              />
              <Label htmlFor="emailSpendingAlerts" className="text-xs font-normal text-foreground cursor-pointer">
                Email for Spending Alerts
              </Label>
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <Checkbox
                id="emailCurrencySpikeAlerts"
                checked={emailCurrencySpikeAlertsEnabled}
                onCheckedChange={(checked) => setEmailCurrencySpikeAlertsEnabled(Boolean(checked))}
              />
              <Label htmlFor="emailCurrencySpikeAlerts" className="text-xs font-normal text-foreground cursor-pointer">
                Email for Currency Spike Alerts
              </Label>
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
      icon: <ReceiptText size={20} className="text-accent mr-2" />,
      details: "Tech: Regex/keyword detection or ML services. Store user-specific rules.",
      implemented: true, 
      content: (
        <div className="space-y-3 pt-2 border-t mt-2">
          <Button onClick={handleIllustrativeCategorize} disabled={categorizingLoading} size="sm" className="w-full sm:w-auto text-xs">
            {categorizingLoading ? <Loader2 size={14} className="mr-1.5 animate-spin"/> : null}
            {categorizingLoading ? "Categorizing..." : "Categorize Sample Transactions (Illustrative)"}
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
      icon: <Target size={20} className="text-accent mr-2" />,
      details: "Database: User-defined goals, adjust with FX rates, show progress.",
      implemented: true,
      content: (
        <div className="space-y-3 pt-2 border-t mt-2">
          {isEditingGoal || !activeGoal ? (
            <div className="space-y-3 p-3 bg-muted/30 rounded-md">
              <h4 className="text-sm font-medium text-primary">{activeGoal ? "Edit Savings Goal" : "Set a New Savings Goal"}</h4>
              <div>
                <Label htmlFor="goalName" className="text-xs text-muted-foreground">Goal Name</Label>
                <Input id="goalName" value={goalNameInput} onChange={(e) => setGoalNameInput(e.target.value)} placeholder="e.g., Vacation Fund" className="text-sm mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="targetAmountGoal" className="text-xs text-muted-foreground">Target Amount</Label>
                  <Input id="targetAmountGoal" type="number" value={targetAmountInput} onChange={(e) => setTargetAmountInput(e.target.value)} placeholder="e.g., 1000" className="text-sm mt-1" />
                </div>
                <div>
                  <Label htmlFor="targetCurrencyGoal" className="text-xs text-muted-foreground">Target Currency</Label>
                  <CurrencySelector currencies={currencies} value={targetCurrencyInput} onChange={setTargetCurrencyInput} disabled={loadingCurrencies} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="savedAmountGoal" className="text-xs text-muted-foreground">Currently Saved</Label>
                  <Input id="savedAmountGoal" type="number" value={savedAmountInput} onChange={(e) => setSavedAmountInput(e.target.value)} placeholder="e.g., 100" className="text-sm mt-1" />
                </div>
                <div>
                  <Label htmlFor="savedCurrencyGoal" className="text-xs text-muted-foreground">Saved Currency</Label>
                  <CurrencySelector currencies={currencies} value={savedCurrencyInput} onChange={setSavedCurrencyInput} disabled={loadingCurrencies} />
                </div>
              </div>
              <Button onClick={handleSetGoal} size="sm" className="w-full sm:w-auto text-xs bg-primary hover:bg-primary/90">
                <Coins size={14} className="mr-1.5"/> {activeGoal ? "Update Goal" : "Set Goal"}
              </Button>
            </div>
          ) : (
            <div className="space-y-2 p-3 bg-secondary/30 rounded-md shadow-sm">
              <div className="flex justify-between items-center mb-1">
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
                Target: {activeGoal.targetAmount.toLocaleString()} {getCurrencyDetails(activeGoal.targetCurrency)?.symbol || ''}{activeGoal.targetCurrency}
              </p>
              <p className="text-xs text-muted-foreground">
                Saved: {activeGoal.savedAmount.toLocaleString()} {getCurrencyDetails(activeGoal.savedCurrency)?.symbol || ''}{activeGoal.savedCurrency}
              </p>
              {convertedSavedAmountDisplay !== null && activeGoal.savedCurrency !== activeGoal.targetCurrency && (
                 <p className="text-xs text-accent italic">
                    Approx. {convertedSavedAmountDisplay.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits: 2})} {getCurrencyDetails(activeGoal.targetCurrency)?.symbol || ''}{activeGoal.targetCurrency}
                 </p>
              )}

              {savingsFxLoading ? (
                <div className="flex items-center text-xs text-muted-foreground py-2">
                  <Loader2 size={14} className="animate-spin mr-2" /> Calculating progress...
                </div>
              ) : (
                <>
                  <Progress value={goalProgress} className="h-3 [&gt;div]:bg-accent mt-1" />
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
      title: "🔒 Secure Data & Privacy",
      description: "Your financial data is protected with robust security measures.",
      icon: <ShieldCheck size={20} className="text-accent mr-2" />,
      details: "Tech: Real Google OAuth 2.0 via Next.js API routes, JWT, HTTPS. Data privacy and security are paramount.",
      implemented: true,
      content: (
        <div className="space-y-3 pt-2 border-t mt-2">
          {isLoggedIn && userName ? (
            <div className="text-center space-y-2 p-3 bg-green-100/50 dark:bg-green-900/30 rounded-md border border-green-500/30">
              <CheckCircle size={20} className="mx-auto text-green-600 dark:text-green-400" />
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                Logged in as: {userName}
              </p>
              <Button asChild variant="link" size="sm" className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 p-0 h-auto">
                <a href="https://myaccount.google.com/?utm_source=sign_in_no_continue&pli=1" target="_blank" rel="noopener noreferrer" className="inline-flex items-center">
                  Manage Google Account <ExternalLink size={12} className="ml-1"/>
                </a>
              </Button>
              <Button onClick={handleLogout} variant="outline" size="sm" className="w-full text-xs">
                <LogOut size={14} className="mr-1.5"/> Logout
              </Button>
            </div>
          ) : (
             <Button 
                onClick={handleGoogleLogin} 
                variant="default" 
                size="sm" 
                className="w-full text-xs text-primary-foreground"
            >
              <LogIn size={14} className="mr-1.5"/> Login with Google
            </Button>
          )}
          <p className="text-xs text-muted-foreground">
            User authentication via Google OAuth 2.0. Secure data transmission (JWT &amp; HTTPS).
          </p>
           <p className="text-xs text-muted-foreground/70 italic pt-1">
            (This feature uses real Google Login. Backend API routes handle OAuth flow and JWT creation.)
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
        if (!targetCurrencyInput) setTargetCurrencyInput(currencies.find(c=>c.code === "USD")?.code || currencies[0].code);
        if (!savedCurrencyInput) setSavedCurrencyInput(currencies.find(c=>c.code === "USD")?.code || currencies[0].code);
    }
  }, [currencies, targetCurrencyInput, savedCurrencyInput]);


  return (
    <section className="p-4 md:p-6 bg-card rounded-2xl shadow-xl max-w-5xl mx-auto border">
      <header className="text-center mb-8">
        <div className="relative w-full h-48 md:h-64 mb-6 rounded-lg overflow-hidden shadow-lg">
            <Image
                data-ai-hint="finance planning"
                src="https://picsum.photos/seed/personalFinanceMain/1200/400"
                alt="Personal Finance Integration Illustration"
                fill
                style={{objectFit: "cover"}}
                className="brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent flex flex-col items-center justify-end p-4 md:p-6">
                <Wallet className="h-12 w-12 md:h-16 md:w-16 text-accent mb-2 drop-shadow-lg" />
                <h2 className="text-3xl md:text-4xl font-bold text-white drop-shadow-md mb-1">Personal Finance Hub</h2>
                <p className="text-md md:text-lg text-gray-200 drop-shadow-sm max-w-2xl">
                Track your spending and savings across different currencies. Easily monitor multi-currency transactions and get better insights into your global finances — all in one place.
                </p>
            </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {features.map((feature) => (
          <Card key={feature.title} className={`shadow-md hover:shadow-lg transition-shadow duration-200 flex flex-col ${feature.implemented ? 'border-accent/50' : 'border-border'}`}>
            {!feature.isChart && (
              <CardHeader className="pb-3 bg-card/50 dark:bg-card/20">
                <CardTitle className="text-lg font-semibold text-primary flex items-center">
                  {React.cloneElement(feature.icon, { size: 22, className: "text-accent mr-3 flex-shrink-0" })} 
                  {feature.title}
                  <div className="ml-auto pl-2">
                    {feature.implemented ? <CheckCircle size={18} className="text-green-500" /> : <Construction size={18} className="text-yellow-500" />}
                  </div>
                </CardTitle>
              </CardHeader>
            )}
            {feature.isChart ? (
                 <ExpenseAnalytics expenses={sampleExpenses} baseCurrency={baseCurrency} />
            ) : (
              <CardContent className="flex-grow space-y-3 pt-3 p-4">
                <p className="text-sm text-muted-foreground">{feature.description}</p>

                {feature.implemented && feature.content && feature.content}

                {!feature.implemented && (
                     <div className="p-3 bg-muted/50 rounded-md text-center text-sm text-muted-foreground italic">
                        <Construction size={18} className="inline-block mr-2 text-primary" /> Feature under development.
                        {feature.content && feature.content}
                    </div>
                )}

                <p className="text-xs text-muted-foreground/70 italic pt-2 border-t border-dashed mt-3">{feature.details}</p>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <div className="mt-6 mb-8 p-6 bg-accent/10 rounded-lg border border-accent/30 text-center">
        <h4 className="text-xl font-semibold text-accent mb-2">User Benefits</h4>
        <p className="text-md italic text-accent-foreground/90 max-w-prose mx-auto">
          “Never worry about exchange rates again. Track your USD spending in Japan or your EUR savings in India with real-time FX-adjusted insights.”
        </p>
      </div>


      <Card className="bg-secondary/30 p-6 rounded-xl shadow-inner mb-8 border border-secondary">
        <CardHeader className="p-0 pb-4 items-center text-center">
            <FileSpreadsheet className="h-10 w-10 text-primary mx-auto mb-3" />
            <CardTitle className="text-2xl text-primary">🚀 More Integrations Planned!</CardTitle>
        </CardHeader>
        <CardContent className="p-0 text-center">
            <p className="text-muted-foreground mb-4">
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
            <li className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-500"/> Security &amp; Data Privacy Measures (Real Google Login Initiated)</li>
            <li className="flex items-center text-muted-foreground/50"><Lock size={16} className="mr-2"/> Beta Launch</li>
            </ul>
            <Progress value={100} className="mt-3 h-2 [&gt;div]:bg-accent" />
             <p className="text-xs text-muted-foreground text-center pt-2">
                (All core features prototyped. Beta launch pending further development and testing.)
            </p>
        </CardContent>
      </Card>
    </section>
  );
}

