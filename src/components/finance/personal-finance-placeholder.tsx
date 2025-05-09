
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Wallet, Construction, CheckCircle, Hourglass, UserCheck, Award } from 'lucide-react';
import Image from 'next/image';

const futureFeatures = [
    { text: "Multi-currency budget tracking", icon: <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" /> },
    { text: "Real-time expense analytics", icon: <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" /> },
    { text: "Auto sync with bank accounts", icon: <Hourglass className="h-4 w-4 text-yellow-500 mr-2 flex-shrink-0" /> },
    { text: "Smart spending alerts", icon: <Hourglass className="h-4 w-4 text-yellow-500 mr-2 flex-shrink-0" /> },
    { text: "Currency-aware transaction categorization", icon: <Hourglass className="h-4 w-4 text-yellow-500 mr-2 flex-shrink-0" /> },
    { text: "Monthly savings goals with FX adjustment", icon: <Hourglass className="h-4 w-4 text-yellow-500 mr-2 flex-shrink-0" /> },
];

const progressItems = [
  { text: "Feature Planning", status: "completed" },
  { text: "API Integration Design", status: "completed" },
  { text: "Security Testing", status: "in-progress" },
  { text: "Beta Launch", status: "pending" },
];

export function PersonalFinancePlaceholder() {
  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg text-left">
      <CardHeader className="text-center">
        <Wallet className="h-12 w-12 text-accent mx-auto mb-4" />
        <CardTitle className="text-3xl font-bold text-primary">Personal Finance Integration</CardTitle>
        <CardDescription className="text-muted-foreground">
          Track your spending and savings across different currencies — seamlessly.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8 p-6">
        <div className="flex justify-center">
          <Image
            data-ai-hint="finance dashboard"
            src="https://picsum.photos/seed/financeDashboard/400/250"
            alt="Personal Finance Dashboard Illustration"
            width={400}
            height={250}
            className="rounded-lg shadow-md border"
          />
        </div>

        <div className="p-4 bg-secondary/30 rounded-md text-center space-y-2 border border-secondary">
          <Construction className="h-8 w-8 text-primary mx-auto" />
          <p className="text-xl font-medium text-primary">Feature Under Construction!</p>
          <p className="text-muted-foreground">
            We're building a powerful personal finance tool to complement your currency needs. Stay tuned for exciting updates!
          </p>
        </div>
        
        <div className="space-y-3 p-4 border rounded-lg bg-background/50 shadow-sm">
          <h4 className="text-xl font-semibold text-primary mb-3">What's Coming:</h4>
          <ul className="space-y-2">
            {futureFeatures.map((feature, index) => (
              <li key={index} className="flex items-center text-sm text-foreground">
                {feature.icon}
                <span>{feature.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 p-4 bg-accent/10 rounded-lg border border-accent/30">
          <h4 className="text-lg font-semibold text-accent mb-2">User Benefits:</h4>
          <p className="text-sm italic text-accent-foreground/90">
            “Never worry about exchange rates again. Track your USD spending in Japan or your EUR savings in India with real-time FX-adjusted insights. Get a unified view of your global finances.”
          </p>
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-background/50 shadow-sm">
          <h4 className="text-xl font-semibold text-primary mb-3">Development Progress:</h4>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {progressItems.map((item, index) => (
              <li key={index} className="flex items-center">
                {item.status === "completed" && <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />}
                {item.status === "in-progress" && <Hourglass className="h-4 w-4 text-yellow-500 mr-2 flex-shrink-0 animate-spin" />}
                {item.status === "pending" && <Award className="h-4 w-4 text-muted-foreground/50 mr-2 flex-shrink-0" />} 
                <span className={item.status === "completed" ? "line-through" : ""}>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-background/50 shadow-sm">
          <h4 className="text-xl font-semibold text-primary mb-2 flex items-center">
            <UserCheck className="h-5 w-5 mr-2 text-primary" /> Testimonial Teaser
          </h4>
          <blockquote className="italic text-sm text-muted-foreground border-l-4 border-primary pl-3">
            “I finally got a unified view of my crypto, USD, and EUR expenses in one dashboard! This is a game-changer for international lifestyles.” – Beta Tester (Coming Soon)
          </blockquote>
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-secondary/30 shadow-inner">
            <h4 className="text-lg font-semibold text-primary">Be the First to Know!</h4>
            <p className="text-sm text-muted-foreground">Sign up for updates and early access to our Personal Finance features.</p>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <Input type="email" placeholder="Enter your email address" className="text-sm flex-grow" aria-label="Email for updates"/>
              <Button disabled variant="default" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
                Notify Me
              </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
