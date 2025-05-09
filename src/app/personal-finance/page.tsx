
'use client';
import { Suspense } from 'react';
import { PersonalFinancePlaceholder } from '@/components/finance/personal-finance-placeholder';
import { Loader2 } from 'lucide-react';

export default function PersonalFinancePage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <Suspense fallback={
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="h-12 w-12 animate-spin text-accent" /> 
          <p className="ml-3 text-muted-foreground">Loading Personal Finance Hub...</p>
        </div>
      }>
        <PersonalFinancePlaceholder />
      </Suspense>
    </div>
  );
}

