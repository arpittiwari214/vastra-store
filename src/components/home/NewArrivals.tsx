import React from 'react';
import { ProductCard } from '@/components/ui/ProductCard';

// Dummy data
const NEW_ARRIVALS = [
  {
    id: '5',
    name: 'Sapphire Tissue Banarasi',
    price: 16500,
    imageUrl: 'https://images.unsplash.com/photo-1596450514735-111a2fea17f8?auto=format&fit=crop&q=80',
    badge: 'New'
  },
  {
    id: '6',
    name: 'Rose Gold Organza',
    price: 12000,
    imageUrl: 'https://images.unsplash.com/photo-1610030469550-136440db7f34?auto=format&fit=crop&q=80',
    badge: 'New'
  },
  {
    id: '7',
    name: 'Mustard Chanderi Silk',
    price: 8900,
    imageUrl: 'https://images.unsplash.com/photo-1601058269784-9125f46bb138?auto=format&fit=crop&q=80',
    badge: 'New'
  },
  {
    id: '8',
    name: 'Classic Black Linen',
    price: 6500,
    imageUrl: 'https://images.unsplash.com/photo-1615886616428-fb4577884814?auto=format&fit=crop&q=80',
    badge: 'New'
  }
];

export function NewArrivals() {
  return (
    <section className="py-24 bg-white border-t border-neutral-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-center justify-center text-center">
          <span className="block text-sm font-semibold uppercase tracking-widest text-secondary-500 mb-3">Just Landed</span>
          <h2 className="font-serif text-3xl md:text-4xl text-primary-950">New Arrivals</h2>
        </div>
        
        {/* We use a simple grid here, but in production with more items this could be a horizontal swiper */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 lg:gap-x-8">
          {NEW_ARRIVALS.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}
