'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ProductImage } from '@/types/schema';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductGalleryProps {
  images: ProductImage[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
  const sortedImages = [...images].sort((a, b) => {
    if (a.is_primary) return -1;
    if (b.is_primary) return 1;
    return a.display_order - b.display_order;
  });

  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % sortedImages.length);
  const prevImage = () => setCurrentIndex((prev) => (prev - 1 + sortedImages.length) % sortedImages.length);

  if (sortedImages.length === 0) {
    return <div className="aspect-[2/3] bg-Primary-100 animate-pulse rounded-lg" />;
  }

  return (
    <div className="flex flex-col md:flex-row-reverse gap-4">
      {/* Main Image */}
      <div className="relative flex-1 aspect-[2/3] bg-Primary-50 overflow-hidden rounded-lg group">
        <Image
          src={sortedImages[currentIndex].url}
          alt={sortedImages[currentIndex].alt_text || 'Product view'}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          priority
        />
        
        {sortedImages.length > 1 && (
          <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={prevImage} className="bg-white/80 p-2 rounded-full text-Primary-950 hover:bg-white transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={nextImage} className="bg-white/80 p-2 rounded-full text-Primary-950 hover:bg-white transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails (Desktop: Vertical, Mobile: Horizontal) */}
      {sortedImages.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:w-24 pb-2 md:pb-0 scrollbar-hide">
          {sortedImages.map((img, idx) => (
            <button
              key={img.id}
              onClick={() => setCurrentIndex(idx)}
              className={`relative w-20 md:w-full aspect-[2/3] flex-shrink-0 rounded overflow-hidden border-2 transition-colors ${
                currentIndex === idx ? 'border-Secondary-500' : 'border-transparent hover:border-Primary-300'
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt_text || `Thumbnail ${idx + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
