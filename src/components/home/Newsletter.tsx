'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    setErrorMessage('');

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({ email: email.trim().toLowerCase() });

      if (error) {
        // Handle duplicate email (unique constraint violation)
        if (error.code === '23505') {
          setErrorMessage('This email is already subscribed.');
        } else {
          setErrorMessage('Something went wrong. Please try again.');
        }
        setStatus('error');
        return;
      }

      setStatus('success');
      setEmail('');
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  return (
    <section className="py-24 bg-primary-950 text-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <span className="block text-sm font-semibold uppercase tracking-widest text-secondary-400 mb-4">
          The Inner Circle
        </span>
        <h2 className="font-serif text-3xl md:text-5xl leading-tight mb-6">
          Join the Vastra Family
        </h2>
        <p className="text-neutral-300 text-lg mb-10 max-w-2xl mx-auto">
          Subscribe to receive exclusive early access to new collections, behind-the-scenes artisanal stories, and private invitations to our offline showcases.
        </p>
        
        {status === 'success' ? (
          <div className="flex flex-col items-center gap-3 max-w-lg mx-auto">
            <CheckCircle2 className="w-10 h-10 text-secondary-400" />
            <p className="text-lg font-medium text-white">Welcome to the family!</p>
            <p className="text-sm text-neutral-400">
              You&apos;ll receive our next newsletter with curated collections and exclusive offers.
            </p>
            <button
              onClick={() => setStatus('idle')}
              className="mt-2 text-sm text-secondary-400 hover:text-secondary-300 underline underline-offset-4 transition-colors"
            >
              Subscribe another email
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row max-w-lg mx-auto gap-4">
              <div className="flex-grow">
                <Input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="border-neutral-700 text-white placeholder:text-neutral-500 focus-visible:border-secondary-500 focus-visible:ring-0"
                  required 
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  disabled={status === 'loading'}
                />
              </div>
              <Button 
                variant="secondary" 
                type="submit" 
                className="whitespace-nowrap bg-secondary-500 text-primary-950 border-transparent hover:bg-secondary-400 hover:text-primary-950 hover:border-transparent disabled:opacity-60"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? 'Subscribing…' : 'Unlock Access'}
              </Button>
            </form>
            {status === 'error' && (
              <div className="flex items-center justify-center gap-2 mt-4 text-sm text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </>
        )}
        <p className="mt-4 text-xs text-neutral-500">
          By subscribing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </section>
  );
}
