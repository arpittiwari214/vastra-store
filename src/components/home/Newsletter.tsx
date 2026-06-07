import React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function Newsletter() {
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
        
        <form className="flex flex-col sm:flex-row max-w-lg mx-auto gap-4">
          <div className="flex-grow">
            <Input 
              type="email" 
              placeholder="Enter your email address" 
              className="border-neutral-700 text-white placeholder:text-neutral-500 focus-visible:border-secondary-500 focus-visible:ring-0"
              required 
            />
          </div>
          <Button variant="secondary" type="submit" className="whitespace-nowrap bg-secondary-500 text-primary-950 border-transparent hover:bg-secondary-400 hover:text-primary-950 hover:border-transparent">
            Unlock Access
          </Button>
        </form>
        <p className="mt-4 text-xs text-neutral-500">
          By subscribing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </section>
  );
}
