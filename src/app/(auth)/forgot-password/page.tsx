'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/account/settings/password`,
    });

    if (error) {
      setError(error.message);
      setIsLoading(false);
      return;
    }

    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-Primary-50 py-16 px-4 flex justify-center items-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-Primary-200 p-8 text-center">
          <h1 className="text-2xl font-playfair font-semibold text-Primary-950 mb-4">Check your email</h1>
          <p className="text-Primary-600 mb-6">We sent a password reset link to {email}.</p>
          <Link href="/login">
            <Button variant="secondary" className="w-full py-3">Return to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-Primary-50 py-16 px-4 flex justify-center items-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-Primary-200 p-8">
        <h1 className="text-3xl font-playfair font-semibold text-Primary-950 mb-2 text-center">Reset Password</h1>
        <p className="text-Primary-600 text-center mb-8">Enter your email and we&apos;ll send you a reset link.</p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-5">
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
          <Button type="submit" variant="primary" className="w-full py-3" disabled={isLoading}>
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-Primary-600">
          Remember your password? <Link href="/login" className="text-Secondary-600 hover:text-Secondary-700 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
