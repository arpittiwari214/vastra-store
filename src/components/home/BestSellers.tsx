import React from 'react';
import { ProductCard } from '@/components/ui/ProductCard';

// Dummy data for visual layout testing
const BEST_SELLERS = [
  {
    id: '1',
    name: 'Midnight Bloom Banarasi',
    price: 14999,
    imageUrl: 'https://images.unsplash.com/photo-1615886616428-fb4577884814?auto=format&fit=crop&q=80',
    badge: 'Bestseller'
  },
  {
    id: '2',
    name: 'Crimson Kanjeevaram Silk',
    price: 22500,
    compareAtPrice: 25000,
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80',
  },
  {
    id: '3',
    name: 'Ivory Gold Tissue Saree',
    price: 18999,
    imageUrl: 'https://images.unsplash.com/photo-1601058269784-9125f46bb138?auto=format&fit=crop&q=80',
  },
  {
    id: '4',
    name: 'Emerald Georgette Drape',
    price: 9500,
    imageUrl: 'https://images.unsplash.com/photo-1615886615783-a006c62483d9?auto=format&fit=crop&q=80',
  }
];

export function BestSellers() {
  return (
    <section className="py-24 bg-neutral-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex items-center justify-between">
          <h2 className="font-serif text-3xl md:text-4xl text-primary-950">Most Loved</h2>
          <a href="/shop/best-sellers" className="hidden sm:block text-sm font-semibold uppercase tracking-wider text-secondary-600 hover:text-secondary-700 transition-colors">
            View All Best Sellers
          </a>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 lg:gap-x-8">
          {BEST_SELLERS.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
        
        <div className="mt-10 text-center sm:hidden">
          <a href="/shop/best-sellers" className="text-sm font-semibold uppercase tracking-wider text-secondary-600 hover:text-secondary-700 transition-colors border-b border-secondary-600 pb-1">
            View All Best Sellers
          </a>
        </div>
      </div>
    </section>
  );
}
