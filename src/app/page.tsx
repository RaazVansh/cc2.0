'use client'; // To allow query param reading and client components

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CurrencyConverter } from '@/components/currency/currency-converter';
import { HistoricalChart } from '@/components/currency/historical-chart';
import { MultiCurrencyConverter } from '@/components/currency/multi-currency-converter';
import { Separator } from '@/components/ui/separator';

// This component is needed because useSearchParams can only be used in Client Components
// that are descendants of a Suspense boundary.
function HomePageContent() {
  const searchParams = useSearchParams();
  const initialAmount = searchParams.get('amount');
  const initialFrom = searchParams.get('from');
  const initialTo = searchParams.get('to');

  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <div className="space-y-12">
        <section id="currency-converter">
          <CurrencyConverter
            initialAmount={initialAmount}
            initialFrom={initialFrom}
            initialTo={initialTo}
          />
        </section>

        <Separator className="my-8 md:my-12" />

        <section id="historical-chart">
          <HistoricalChart />
        </section>

        <Separator className="my-8 md:my-12" />

        <section id="multi-currency-converter">
          <MultiCurrencyConverter />
        </section>
      </div>
    </div>
  );
}


export default function Home() {
  return (
    <Suspense fallback={<div>Loading page content...</div>}> {/* Suspense for useSearchParams */}
      <HomePageContent />
    </Suspense>
  );
}
