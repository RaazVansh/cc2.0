import { RatePredictionTool } from '@/components/ai/rate-prediction-tool';

export const metadata = {
  title: 'AI Rate Prediction',
};

export default function RatePredictionPage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <RatePredictionTool />
    </div>
  );
}
