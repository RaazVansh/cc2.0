import { RateAlerts } from '@/components/alerts/rate-alerts-placeholder'; // File name remains, component name changes

export const metadata = {
  title: 'Custom Rate Alerts', // Updated title
};

export default function RateAlertsPage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <RateAlerts />
    </div>
  );
}
```