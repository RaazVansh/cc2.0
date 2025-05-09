'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet, Construction } from 'lucide-react';
import Image from 'next/image';

export function PersonalFinancePlaceholder() {
  return (
    <Card className="w-full max-w-lg mx-auto shadow-xl rounded-lg text-center">
      <CardHeader>
        <Wallet className="h-12 w-12 text-accent mx-auto mb-4" />
        <CardTitle className="text-2xl font-semibold text-primary">Personal Finance Integration</CardTitle>
        <CardDescription className="text-muted-foreground">
          Track your spending and savings across different currencies.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="flex justify-center">
          <Image
            data-ai-hint="finance chart"
            src="https://picsum.photos/seed/personalfinance/300/200"
            alt="Personal Finance Illustration"
            width={300}
            height={200}
            className="rounded-lg shadow-md"
          />
        </div>
        <div className="p-4 bg-secondary/30 rounded-md text-center space-y-2">
            <Construction className="h-8 w-8 text-primary mx-auto" />
          <p className="text-lg font-medium text-primary">Feature Coming Soon!</p>
          <p className="text-muted-foreground">
            We are working hard to bring you seamless integration with your favorite personal finance tools.
            Stay tuned for updates!
          </p>
        </div>
        <Button disabled variant="outline" className="w-full">
          Connect Finance Tool (Coming Soon)
        </Button>
      </CardContent>
    </Card>
  );
}
