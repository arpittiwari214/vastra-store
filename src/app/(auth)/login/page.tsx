'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { useCartStore } from '@/store/cart';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect_to') || '/account';
  const { syncCart } = useCartStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setIsLoading(false);
      return;
    }

    if (data.session) {
      // Sync localStorage cart to database
      await syncCart(data.session.user.id);
      router.push(redirectTo);
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-Primary-50 py-16 px-4 flex justify-center items-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-Primary-200 p-8">
        <h1 className="text-3xl font-playfair font-semibold text-Primary-950 mb-2 text-center">Welcome Back</h1>
        <p className="text-Primary-600 text-center mb-8">Sign in to your Vastra account</p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-Primary-950 mb-1">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-Primary-300 rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" 
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="block text-sm font-medium text-Primary-950">Password</label>
              <Link href="/forgot-password" className="text-sm text-Secondary-600 hover:text-Secondary-700">Forgot?</Link>
            </div>
            <input 
              type="password" 
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-Primary-300 rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" 
            />
          </div>
          <Button type="submit" variant="primary" className="w-full py-3" disabled={isLoading}>
            {isLoading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-Primary-600">
          Don&apos;t have an account? <Link href={`/signup?redirect_to=${encodeURIComponent(redirectTo)}`} className="text-Secondary-600 hover:text-Secondary-700 font-medium">Create one</Link>
        </p>
      </div>
    </div>
  );
}
