import { GeoSuggestionsTool } from '@/components/ai/geo-suggestions-tool';

export const metadata = {
  title: 'Geo-Aware Suggestions',
};

export default function GeoSuggestionsPage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <GeoSuggestionsTool />
    </div>
  );
}
