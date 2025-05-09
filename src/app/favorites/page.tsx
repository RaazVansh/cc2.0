import { FavoritesList } from '@/components/favorites/favorites-list';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export const metadata = {
  title: 'Favorite Pairs',
};

export default function FavoritesPage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <Card className="w-full max-w-2xl mx-auto shadow-xl rounded-lg mb-8">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">Your Favorite Pairs</CardTitle>
          <CardDescription className="text-muted-foreground">
            Quickly access your most frequently used currency conversions.
          </CardDescription>
        </CardHeader>
      </Card>
      <FavoritesList />
    </div>
  );
}
