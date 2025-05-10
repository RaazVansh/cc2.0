
'use client';

import { useEffect, useState, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2 } from 'lucide-react';
import { CurrencyConverter } from '@/components/currency/currency-converter';
import { HistoricalChart } from '@/components/currency/historical-chart';
import { MultiCurrencyConverter } from '@/components/currency/multi-currency-converter';
import { Separator } from '@/components/ui/separator';
import { useSearchParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface User {
  name?: string;
  email?: string;
  picture?: string;
}

function AuthSection() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const error = searchParams.get('error');
    if (error) {
      let errorMessage = 'An error occurred during login.';
      if (error === 'MissingAuthCode') {
        errorMessage = 'Authentication failed: Authorization code missing.';
      } else if (error === 'GoogleCallbackError') {
        errorMessage = 'Authentication failed: Error during Google callback.';
      }
      toast({
        title: 'Login Error',
        description: errorMessage,
        variant: 'destructive',
      });
      // Remove error from URL
      router.replace('/', { scroll: false });
    }
  }, [searchParams, router, toast]);

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch('/api/auth/logout');
      setUser(null);
      toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
    } catch (error) {
      console.error('Logout failed:', error);
      toast({ title: 'Logout Error', description: 'Failed to log out. Please try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-4">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="mb-8 text-center">
      {user ? (
        <Card className="max-w-sm mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">Welcome, {user.name || 'User'}!</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-3">
            {user.picture && (
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.picture} alt={user.name || 'User avatar'} />
                <AvatarFallback>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
              </Avatar>
            )}
            {user.email && <p className="text-sm text-muted-foreground">{user.email}</p>}
            <Button onClick={handleLogout} variant="outline" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Logout
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <a href="/api/auth/login">Login with Google</a>
        </Button>
      )}
    </div>
  );
}

export default function Home() {
  const searchParams = useSearchParams();
  const initialAmount = searchParams.get('amount');
  const initialFrom = searchParams.get('from');
  const initialTo = searchParams.get('to');
  
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <Suspense fallback={<div className="flex justify-center items-center py-4"><Loader2 className="h-8 w-8 animate-spin text-accent" /></div>}>
        <AuthSection />
      </Suspense>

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
