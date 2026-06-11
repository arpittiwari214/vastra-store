'use client';

import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

const sizeMap = {
  sm: 'w-3.5 h-3.5',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export function StarRating({
  rating,
  maxStars = 5,
  size = 'md',
  interactive = false,
  onChange,
  className = '',
}: StarRatingProps) {
  const [hoveredStar, setHoveredStar] = React.useState<number | null>(null);

  const displayRating = hoveredStar !== null ? hoveredStar : rating;

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {Array.from({ length: maxStars }, (_, i) => {
        const starIndex = i + 1;
        const isFilled = starIndex <= Math.floor(displayRating);
        const isHalf = !isFilled && starIndex <= displayRating + 0.5;

        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} focus:outline-none`}
            onClick={() => interactive && onChange?.(starIndex)}
            onMouseEnter={() => interactive && setHoveredStar(starIndex)}
            onMouseLeave={() => interactive && setHoveredStar(null)}
            aria-label={`${starIndex} star${starIndex > 1 ? 's' : ''}`}
          >
            <Star
              className={`${sizeMap[size]} ${
                isFilled
                  ? 'fill-secondary-500 text-secondary-500'
                  : isHalf
                    ? 'fill-secondary-500/50 text-secondary-500'
                    : 'fill-neutral-200 text-neutral-200'
              } transition-colors`}
            />
          </button>
        );
      })}
    </div>
  );
}
