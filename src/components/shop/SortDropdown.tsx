'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export function SortDropdown() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get('sortBy') || '';

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) {
      params.set('sortBy', e.target.value);
    } else {
      params.delete('sortBy');
    }
    params.set('page', '1');
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex items-center space-x-2">
      <label htmlFor="sort" className="text-sm font-medium text-Primary-700 hidden sm:block">Sort by:</label>
      <select
        id="sort"
        value={currentSort}
        onChange={handleSortChange}
        className="text-sm border-Primary-200 border rounded-none py-2 px-3 bg-transparent text-Primary-950 focus:outline-none focus:ring-1 focus:ring-Secondary-500"
      >
        <option value="">Featured</option>
        <option value="newest">New Arrivals</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="rating">Top Rated</option>
      </select>
    </div>
  );
}
