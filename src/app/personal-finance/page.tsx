import { PersonalFinancePlaceholder } from '@/components/finance/personal-finance-placeholder';

export const metadata = {
  title: 'Personal Finance',
};

export default function PersonalFinancePage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <PersonalFinancePlaceholder />
    </div>
  );
}
