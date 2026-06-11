import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Search, SearchX } from 'lucide-react';
import { getProducts } from '@/lib/supabase/products';
import { ProductCard } from '@/components/ui/ProductCard';

export const metadata: Metadata = {
  title: 'Search Results | Vastra',
  description: 'Search for luxury sarees, ethnic wear, and handwoven textiles at Vastra.',
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() || '';

  const results = query
    ? await getProducts({ query, limit: 24 })
    : { data: [], count: 0, totalPages: 0, currentPage: 1 };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Search Form */}
        <div className="max-w-2xl mx-auto mb-12 sm:mb-16">
          <h1 className="font-serif text-3xl sm:text-4xl text-primary-950 text-center mb-8 tracking-tight">
            Search
          </h1>
          <form action="/search" method="GET">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 group-focus-within:text-primary-950 transition-colors" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="Search sarees, fabrics, collections..."
                className="w-full pl-12 pr-4 py-4 text-base bg-white border border-neutral-200 focus:border-primary-950 focus:ring-1 focus:ring-primary-950 outline-none transition-all text-primary-950 placeholder:text-neutral-400"
                autoComplete="off"
              />
            </div>
          </form>
        </div>

        {/* Results */}
        {query ? (
          <>
            {/* Results Count */}
            <div className="mb-8">
              <p className="text-sm text-neutral-500">
                <span className="font-semibold text-primary-950">{results.count}</span>
                {results.count === 1 ? ' result' : ' results'} for{' '}
                <span className="font-medium text-primary-950">&ldquo;{query}&rdquo;</span>
              </p>
            </div>

            {results.data.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {results.data.map((product) => {
                  const primaryImage = product.images.find((img) => img.is_primary);
                  const imageUrl = primaryImage?.url || product.images[0]?.url || '/placeholder-product.jpg';

                  let badge: string | undefined;
                  if (product.is_new_arrival) badge = 'New';
                  else if (product.is_best_seller) badge = 'Best Seller';

                  return (
                    <ProductCard
                      key={product.id}
                      id={product.slug}
                      name={product.name}
                      price={product.price}
                      compareAtPrice={product.compare_at_price ?? undefined}
                      imageUrl={imageUrl}
                      badge={badge}
                    />
                  );
                })}
              </div>
            ) : (
              /* No Results State */
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-neutral-100 flex items-center justify-center">
                  <SearchX className="w-7 h-7 text-neutral-400" />
                </div>
                <h2 className="font-serif text-2xl text-primary-950 mb-3">
                  No results found
                </h2>
                <p className="text-neutral-500 max-w-md mx-auto mb-8">
                  We couldn&apos;t find anything matching &ldquo;{query}&rdquo;. Try a different search term or browse our collections.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-6 py-3 bg-primary-950 text-white text-sm font-medium tracking-wider uppercase hover:bg-primary-900 transition-colors"
                >
                  Browse Collections
                </Link>
              </div>
            )}
          </>
        ) : (
          /* No Query State */
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-neutral-100 flex items-center justify-center">
              <Search className="w-7 h-7 text-neutral-400" />
            </div>
            <p className="text-neutral-500">
              Enter a search term to find sarees, fabrics, and collections.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
