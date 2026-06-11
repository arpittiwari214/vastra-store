import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';

interface ProductCardProps {
  id?: string;
  name?: string;
  title?: string;
  slug?: string;
  brand?: string;
  price: number;
  compareAtPrice?: number;
  imageUrl: string;
  hoverImageUrl?: string;
  badge?: string;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  avgRating?: number;
  totalReviews?: number;
}

export function ProductCard({
  id,
  name,
  title,
  slug,
  brand,
  price,
  compareAtPrice,
  imageUrl,
  hoverImageUrl,
  badge,
  isNewArrival,
  isBestSeller,
  avgRating,
  totalReviews,
}: ProductCardProps) {
  const displayName = name || title || 'Product';
  const href = slug || `/product/${id}`;

  const computedBadge = badge || (isNewArrival ? 'New' : isBestSeller ? 'Bestseller' : undefined);
  const discount = compareAtPrice ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100) : 0;

  return (
    <div className="group flex flex-col">
      <Link href={href} className="relative aspect-[2/3] w-full overflow-hidden bg-neutral-100 mb-4">
        {computedBadge && (
          <div className="absolute top-3 left-3 z-10 bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-primary-950">
            {computedBadge}
          </div>
        )}
        {discount > 0 && (
          <div className="absolute top-3 right-3 z-10 bg-primary-950 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
            -{discount}%
          </div>
        )}
        <Image
          src={imageUrl}
          alt={displayName}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {hoverImageUrl && (
          <Image
            src={hoverImageUrl}
            alt={`${displayName} - alternate view`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {/* Quick Add overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button className="w-full bg-white/90 py-2.5 text-sm font-semibold uppercase tracking-wider text-primary-950 shadow-sm backdrop-blur-sm hover:bg-white">
            Quick View
          </button>
        </div>
      </Link>

      <div className="flex flex-col text-left">
        {brand && <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">{brand}</span>}
        <Link href={href} className="font-serif text-lg text-primary-950 hover:text-primary-800 transition-colors leading-snug">
          {displayName}
        </Link>

        {/* Rating */}
        {avgRating !== undefined && avgRating > 0 && (
          <div className="flex items-center gap-1.5 mt-1">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3 h-3 ${
                    star <= Math.round(avgRating) ? 'fill-secondary-500 text-secondary-500' : 'fill-neutral-200 text-neutral-200'
                  }`}
                />
              ))}
            </div>
            {totalReviews !== undefined && totalReviews > 0 && (
              <span className="text-[11px] text-neutral-500">({totalReviews})</span>
            )}
          </div>
        )}

        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-sm font-medium text-neutral-900">₹{price.toLocaleString('en-IN')}</span>
          {compareAtPrice && (
            <span className="text-xs text-neutral-400 line-through">₹{compareAtPrice.toLocaleString('en-IN')}</span>
          )}
        </div>
      </div>
    </div>
  );
}
