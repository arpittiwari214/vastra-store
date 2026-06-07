import React from 'react';
import Link from 'next/link';

export function FeaturedCollections() {
  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex items-center justify-between">
          <h2 className="font-serif text-3xl md:text-4xl text-primary-950">Curated For You</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Large Banner Left */}
          <Link href="/collections/bridal" className="group relative h-[400px] lg:h-[600px] overflow-hidden bg-neutral-200 block">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1583391733958-d25e61c19400?auto=format&fit=crop&q=80")' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-8 left-8">
              <h3 className="font-serif text-3xl text-white mb-2">Bridal Trousseau</h3>
              <span className="text-sm text-white uppercase tracking-wider border-b border-white pb-1 group-hover:text-secondary-300 group-hover:border-secondary-300 transition-colors">Shop the Look</span>
            </div>
          </Link>

          {/* Stacked Right */}
          <div className="flex flex-col gap-6">
            <Link href="/collections/festive" className="group relative h-[250px] lg:h-[calc(300px-0.75rem)] overflow-hidden bg-neutral-200 block">
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1610030469550-136440db7f34?auto=format&fit=crop&q=80")' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-8 left-8">
                <h3 className="font-serif text-2xl text-white mb-2">Festive Edit</h3>
                <span className="text-sm text-white uppercase tracking-wider border-b border-white pb-1 group-hover:text-secondary-300 group-hover:border-secondary-300 transition-colors">Shop the Look</span>
              </div>
            </Link>

            <Link href="/collections/casual" className="group relative h-[250px] lg:h-[calc(300px-0.75rem)] overflow-hidden bg-neutral-200 block">
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1596450514735-111a2fea17f8?auto=format&fit=crop&q=80")' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-8 left-8">
                <h3 className="font-serif text-2xl text-white mb-2">Everyday Elegance</h3>
                <span className="text-sm text-white uppercase tracking-wider border-b border-white pb-1 group-hover:text-secondary-300 group-hover:border-secondary-300 transition-colors">Shop the Look</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
