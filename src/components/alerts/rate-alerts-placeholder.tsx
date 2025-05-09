
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BellRing, AlertTriangle, CheckCircle, Settings, Mail } from 'lucide-react';
import Image from 'next/image';

const comingSoonFeatures = [
    { text: "Set target rate for any currency pair", icon: <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" /> },
    { text: "Receive email notifications (coming soon)", icon: <Mail className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" /> },
    { text: "One-time or recurring alert options", icon: <Settings className="h-4 w-4 text-gray-500 mr-2 flex-shrink-0" /> },
    { text: "View and manage active/past alerts", icon: <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" /> },
];


export function RateAlertsPlaceholder() {
  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg text-left">
      <CardHeader className="text-center">
        <BellRing className="h-12 w-12 text-accent mx-auto mb-4" />
        <CardTitle className="text-3xl font-bold text-primary">Custom Rate Alerts</CardTitle>
        <CardDescription className="text-muted-foreground">
          Get notified when your target exchange rates are met. Never miss an opportunity.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8 p-6">
        <div className="flex justify-center">
          <Image
            data-ai-hint="notification bell"
            src="https://picsum.photos/seed/rateAlerts/400/250"
            alt="Rate Alerts Illustration"
            width={400}
            height={250}
            className="rounded-lg shadow-md border"
          />
        </div>

        <div className="p-4 bg-secondary/30 rounded-md text-center space-y-2 border border-secondary">
          <AlertTriangle className="h-8 w-8 text-primary mx-auto" />
          <p className="text-xl font-medium text-primary">Feature Coming Soon!</p>
          <p className="text-muted-foreground">
            We are currently developing this feature to provide you with timely rate notifications.
          </p>
        </div>
        
        <div className="space-y-3 p-4 border rounded-lg bg-background/50 shadow-sm">
          <h4 className="text-xl font-semibold text-primary mb-3">Key Features to Expect:</h4>
          <ul className="space-y-2">
            {comingSoonFeatures.map((feature, index) => (
              <li key={index} className="flex items-center text-sm text-foreground">
                {feature.icon}
                <span>{feature.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 p-4 bg-accent/10 rounded-lg border border-accent/30">
          <h4 className="text-lg font-semibold text-accent mb-2">Why Use Rate Alerts?</h4>
          <p className="text-sm italic text-accent-foreground/90">
            “Stay ahead of market movements. Whether you're planning a trip, an investment, or a transfer, 
            our rate alerts will help you execute at the right time.”
          </p>
        </div>


        <div className="space-y-3 p-4 border rounded-lg bg-secondary/30 shadow-inner">
            <h4 className="text-lg font-semibold text-primary">Get Notified When It's Ready!</h4>
            <p className="text-sm text-muted-foreground">Sign up to be among the first to use our Rate Alerts feature.</p>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <Input type="email" placeholder="your.email@example.com" className="text-sm flex-grow" aria-label="Email for updates"/>
              <Button disabled variant="default" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
                Notify Me
              </Button>
            </div>
             <p className="text-xs text-muted-foreground text-center pt-2">
                (This form is a placeholder and not functional yet.)
            </p>
        </div>
      </CardContent>
    </Card>
  );
}
