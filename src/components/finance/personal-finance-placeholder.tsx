
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Wallet, PieChart, Link2, Bell, ReceiptText, Target, Construction, Lock } from "lucide-react";
import Image from "next/image";

const features = [
  {
    title: "Budget Tracking & FX Rates",
    description: "Set and track budgets for multiple currencies with real-time FX rates.",
    icon: <Wallet size={24} className="text-accent" />,
    details: "API: Frankfurter or ExchangeRate-API. Store budgets, fetch live FX rates, convert dynamically.",
  },
  {
    title: "Expense Analytics",
    description: "Visualize where your money goes — in any currency.",
    icon: <PieChart size={24} className="text-accent" />,
    details: "Tech: Chart.js or Recharts. Store categorized expenses by currency, display charts.",
  },
  {
    title: "Bank Sync",
    description: "Connect your bank accounts for seamless transaction imports.",
    icon: <Link2 size={24} className="text-accent" />,
    details: "API: Plaid or Salt Edge. Securely authenticate, fetch and map transactions.",
  },
  {
    title: "Smart Alerts",
    description: "Get notified about unusual spending or currency spikes.",
    icon: <Bell size={24} className="text-accent" />,
    details: "Logic: User-defined thresholds, scheduled jobs (CRON/Firebase Functions). Notifications: Email/In-app.",
  },
  {
    title: "Transaction Categorization",
    description: "Automatically categorize transactions, aware of currency differences.",
    icon: <ReceiptText size={24} className="text-accent" />,
    details: "Tech: Regex/keyword detection or ML services. Store user-specific rules.",
  },
  {
    title: "Savings Goals",
    description: "Set and track monthly savings goals with FX adjustments.",
    icon: <Target size={24} className="text-accent" />,
    details: "Database: User-defined goals, adjust with FX rates, show progress.",
  },
  {
    title: "Security",
    description: "Robust security measures to protect your financial data.",
    icon: <Lock size={24} className="text-accent" />,
    details: "Tech: OAuth 2.0, JWT, HTTPS, input sanitization. Ensuring data privacy and security.",
  }
];

export function PersonalFinancePlaceholder() {
  return (
    <section className="p-4 md:p-6 bg-card rounded-2xl shadow-xl max-w-4xl mx-auto border">
      <header className="text-center mb-8">
        <div className="relative w-full h-48 md:h-64 mb-6 rounded-lg overflow-hidden shadow-lg">
            <Image
                data-ai-hint="finance dashboard"
                src="https://picsum.photos/seed/financeDashboard/800/400"
                alt="Personal Finance Dashboard Illustration"
                layout="fill"
                objectFit="cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex flex-col items-center justify-end p-6">
                <Wallet className="h-16 w-16 text-accent mb-2 drop-shadow-lg" />
                <h2 className="text-3xl font-bold text-white drop-shadow-md mb-1">Personal Finance Integration</h2>
                <p className="text-lg text-gray-200 drop-shadow-sm max-w-2xl">
                Track your spending and savings across different currencies.
                Easily monitor multi-currency transactions and get better insights into your global finances — all in one place.
                </p>
            </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {features.map((feature) => (
          <Card key={feature.title} className="shadow-md hover:shadow-lg transition-shadow duration-200 flex flex-col">
            <CardHeader>
              <CardTitle className="text-xl text-primary flex items-center gap-2">
                {feature.icon} {feature.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground mb-2">{feature.description}</p>
              <p className="text-xs text-muted-foreground/70 italic">{feature.details}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="mt-6 mb-8 p-4 bg-accent/10 rounded-lg border border-accent/30 text-center">
        <h4 className="text-lg font-semibold text-accent mb-2">User Benefits</h4>
        <p className="text-sm italic text-accent-foreground/90">
          “Never worry about exchange rates again. Track your USD spending in Japan or your EUR savings in India with real-time FX-adjusted insights.”
        </p>
      </div>


      <Card className="bg-secondary/30 p-6 rounded-xl shadow-inner mb-8 border border-secondary">
        <CardHeader className="p-0 pb-4 items-center text-center">
            <Construction className="h-10 w-10 text-primary mx-auto mb-3" />
            <CardTitle className="text-2xl text-primary">🚧 Features Coming Soon!</CardTitle>
        </CardHeader>
        <CardContent className="p-0 text-center">
            <p className="text-muted-foreground mb-4">
            We are working hard to bring you seamless integration with your favorite personal finance tools.
            Stay tuned for updates!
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
            <li className="flex items-center"><span className="mr-2 text-green-500">✅</span> Feature Planning & Design</li>
            <li className="flex items-center"><span className="mr-2 text-green-500">✅</span> Core API Integration Strategy</li>
            <li className="flex items-center"><span className="mr-2 text-yellow-500">⏳</span> Security & Authentication Setup</li>
            <li className="flex items-center"><span className="mr-2 text-muted-foreground/50">⬜</span> Initial Backend Development</li>
            <li className="flex items-center"><span className="mr-2 text-muted-foreground/50">⬜</span> Frontend Implementation</li>
            <li className="flex items-center"><span className="mr-2 text-muted-foreground/50">⬜</span> Beta Launch</li>
            </ul>
            <Progress value={33} className="mt-3 h-2 [&>div]:bg-accent" />
             <p className="text-xs text-muted-foreground text-center pt-2">
                (Progress is illustrative.)
            </p>
        </CardContent>
      </Card>
    </section>
  );
}

