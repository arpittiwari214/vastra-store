import React from 'react';
import { Button } from '@/components/ui/Button';

export function Hero() {
  return (
    <section className="relative h-[70vh] lg:h-[80vh] w-full overflow-hidden bg-neutral-900">
      {/* Background Image Placeholder */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-70"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1610030469983-98e550d615ef?auto=format&fit=crop&q=80")' }}
      />
      
      {/* Content */}
      <div className="relative h-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 lg:justify-center lg:pb-0">
        <div className="max-w-2xl text-white">
          <span className="block text-sm font-semibold uppercase tracking-widest text-secondary-300 mb-4">
            The Festive Collection '26
          </span>
          <h1 className="font-serif text-5xl lg:text-7xl leading-tight mb-6">
            Timeless Weaves, <br className="hidden lg:block"/> Modern Elegance.
          </h1>
          <p className="text-lg lg:text-xl text-neutral-200 mb-8 max-w-xl">
            Discover our hand-picked selection of authentic Banarasi and Kanjeevaram sarees, crafted for your most cherished moments.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="primary" size="lg" className="w-full sm:w-auto bg-primary-700 hover:bg-primary-800">
              Explore Collection
            </Button>
            <Button variant="secondary" size="lg" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
              Shop Best Sellers
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
