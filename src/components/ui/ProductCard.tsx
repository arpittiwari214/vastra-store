import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface ProductCardProps {
  id: string;
  name: string;
  brand?: string;
  price: number;
  compareAtPrice?: number;
  imageUrl: string;
  badge?: string;
}

export function ProductCard({ id, name, brand, price, compareAtPrice, imageUrl, badge }: ProductCardProps) {
  return (
    <div className="group flex flex-col">
      <Link href={`/product/${id}`} className="relative aspect-[2/3] w-full overflow-hidden bg-neutral-100 mb-4">
        {badge && (
          <div className="absolute top-2 left-2 z-10 bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-primary-950">
            {badge}
          </div>
        )}
        {/* We use standard img for placeholder, but normally next/image is used here */}
        <img 
          src={imageUrl} 
          alt={name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Quick Add overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button className="w-full bg-white/90 py-2.5 text-sm font-semibold uppercase tracking-wider text-primary-950 shadow-sm backdrop-blur-sm hover:bg-white">
            Quick Add
          </button>
        </div>
      </Link>
      
      <div className="flex flex-col text-left">
        {brand && <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">{brand}</span>}
        <Link href={`/product/${id}`} className="font-serif text-lg text-primary-950 hover:text-primary-800 transition-colors">
          {name}
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm font-medium text-neutral-900">₹{price.toLocaleString('en-IN')}</span>
          {compareAtPrice && (
            <span className="text-xs text-neutral-500 line-through">₹{compareAtPrice.toLocaleString('en-IN')}</span>
          )}
        </div>
      </div>
    </div>
  );
}
