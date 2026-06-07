import React from 'react';
import { Button } from '@/components/ui/Button';

export function BrandStory() {
  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          
          {/* Image Side */}
          <div className="w-full lg:w-1/2">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
              <img 
                src="https://images.unsplash.com/photo-1605902302324-f7c87c089a80?auto=format&fit=crop&q=80" 
                alt="Indian Artisan Weaving" 
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 border-[16px] border-white/20"></div>
            </div>
          </div>

          {/* Text Side */}
          <div className="w-full lg:w-1/2 lg:pl-8">
            <span className="block text-sm font-semibold uppercase tracking-widest text-secondary-500 mb-4">Our Heritage</span>
            <h2 className="font-serif text-4xl lg:text-5xl text-primary-950 leading-tight mb-6">
              Generations of <br className="hidden lg:block"/> Handwoven Legacy
            </h2>
            <div className="space-y-4 text-neutral-600 leading-relaxed mb-8">
              <p>
                At Vastra, we believe that every weave tells a story. For over four decades, our family has worked closely with master artisans across Varanasi, Kanchipuram, and Chanderi to bring you authentic, unadulterated craftsmanship.
              </p>
              <p>
                We bypass middlemen to ensure that the weavers receive their rightful value, while you receive an heirloom piece that transcends fleeting trends. From the intricate kadhwa zari work to the purity of the silk, our sarees are a testament to India's glorious textile heritage.
              </p>
            </div>
            <Button variant="secondary">Discover Our Story</Button>
          </div>
          
        </div>
      </div>
    </section>
  );
}
