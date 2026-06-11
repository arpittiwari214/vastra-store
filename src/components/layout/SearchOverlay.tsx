'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight } from 'lucide-react';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      // Focus after a brief delay to ensure the overlay is rendered
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => {
        clearTimeout(timer);
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = '';
      };
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscape]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      setQuery('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col" role="dialog" aria-modal="true" aria-label="Search">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-white/95 backdrop-blur-lg"
        onClick={onClose}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-start pt-24 sm:pt-32 px-4 sm:px-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-neutral-500 hover:text-primary-950 transition-colors"
          aria-label="Close search"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Heading */}
        <h2 className="font-serif text-3xl sm:text-4xl text-primary-950 mb-10 tracking-tight">
          What are you looking for?
        </h2>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-2xl">
          <div className="relative group">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 group-focus-within:text-primary-950 transition-colors" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sarees, fabrics, collections..."
              className="w-full pl-8 pr-12 py-4 text-lg sm:text-xl bg-transparent border-b-2 border-neutral-200 focus:border-primary-950 outline-none transition-colors text-primary-950 placeholder:text-neutral-400"
              autoComplete="off"
            />
            {query.trim() && (
              <button
                type="submit"
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-primary-950 hover:text-secondary-600 transition-colors"
                aria-label="Search"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </form>

        {/* Quick Links */}
        <div className="mt-12 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400 mb-4">
            Popular Searches
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Banarasi', 'Kanjeevaram', 'Bridal', 'Silk', 'Chiffon', 'Wedding'].map((term) => (
              <button
                key={term}
                onClick={() => {
                  router.push(`/search?q=${encodeURIComponent(term)}`);
                  setQuery('');
                  onClose();
                }}
                className="px-4 py-2 text-sm text-neutral-600 border border-neutral-200 hover:border-primary-950 hover:text-primary-950 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
