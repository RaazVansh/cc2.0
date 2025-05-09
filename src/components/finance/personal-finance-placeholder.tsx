'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Wallet, PieChart, Link2, Bell, ReceiptText, Target, Construction } from "lucide-react";

export function PersonalFinancePlaceholder() {
  return (
    <section className="p-4 md:p-6 bg-card rounded-2xl shadow-xl max-w-4xl mx-auto border">
      <header className="text-center mb-8">
        <Wallet className="h-16 w-16 text-accent mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-primary mb-2">💸 Personal Finance Integration</h2>
        <p className="text-lg text-muted-foreground mb-6">
          Track your spending and savings across different currencies.
          Easily monitor multi-currency transactions and get better insights into your global finances — all in one place.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2"><Wallet size={24} className="text-accent" /> Budget Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Set and track budgets for multiple currencies with real-time FX rates.</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2"><PieChart size={24} className="text-accent" /> Expense Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Visualize where your money goes — in any currency.</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2"><Link2 size={24} className="text-accent" /> Bank Sync</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Connect your bank accounts for seamless transaction imports.</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2"><Bell size={24} className="text-accent" /> Smart Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Get notified about unusual spending or currency spikes.</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2"><ReceiptText size={24} className="text-accent" /> Transaction Categorization</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Automatically categorize transactions, aware of currency differences.</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center gap-2"><Target size={24} className="text-accent" /> Savings Goals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Set and track monthly savings goals with FX adjustments.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-secondary/30 p-6 rounded-xl shadow-inner mb-8 border border-secondary">
        <CardHeader className="p-0 pb-4 items-center text-center">
            <Construction className="h-10 w-10 text-primary mx-auto mb-3" />
            <CardTitle className="text-2xl text-primary">🚧 Feature Coming Soon!</CardTitle>
        </CardHeader>
        <CardContent className="p-0 text-center">
            <p className="text-muted-foreground mb-4">
            We are working hard to bring you seamless integration with your favorite personal finance tools like Mint, YNAB, and PocketGuard.
            Stay tuned for updates!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <Input type="email" placeholder="Enter your email for updates" className="flex-1 text-sm" />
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
            <li className="flex items-center"><span className="mr-2 text-green-500">✅</span> Feature Planning</li>
            <li className="flex items-center"><span className="mr-2 text-green-500">✅</span> API Integration Design</li>
            <li className="flex items-center"><span className="mr-2 text-yellow-500">⏳</span> Security Testing</li>
            <li className="flex items-center"><span className="mr-2 text-muted-foreground/50">⬜</span> Beta Launch</li>
            </ul>
            <Progress value={60} className="mt-3 h-2 [&>div]:bg-accent" />
        </CardContent>
      </Card>
    </section>
  );
}
