import { ConversionCalculator } from '@/components/calculator/conversion-calculator';

export const metadata = {
  title: 'Shopping Cost Calculator',
};

export default function CalculatorPage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <ConversionCalculator />
    </div>
  );
}
