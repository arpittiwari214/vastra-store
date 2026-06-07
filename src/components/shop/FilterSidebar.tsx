'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { X, Filter } from 'lucide-react';

interface FilterSidebarProps {
  categories: { name: string; slug: string }[];
  currentCategory?: string;
}

export function FilterSidebar({ categories, currentCategory }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  // Local state for filters
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>(
    searchParams.getAll('fabric')
  );
  const [minPrice, setMinPrice] = useState<string>(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState<string>(searchParams.get('maxPrice') || '');

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    // Fabrics
    params.delete('fabric');
    selectedFabrics.forEach(f => params.append('fabric', f));
    
    // Price
    if (minPrice) params.set('minPrice', minPrice);
    else params.delete('minPrice');
    
    if (maxPrice) params.set('maxPrice', maxPrice);
    else params.delete('maxPrice');
    
    // Reset to page 1 on filter change
    params.set('page', '1');

    const basePath = currentCategory ? `/shop/${currentCategory}` : '/shop';
    router.push(`${basePath}?${params.toString()}`);
    setIsOpen(false);
  };

  const clearFilters = () => {
    setSelectedFabrics([]);
    setMinPrice('');
    setMaxPrice('');
    const basePath = currentCategory ? `/shop/${currentCategory}` : '/shop';
    router.push(basePath);
    setIsOpen(false);
  };

  const toggleFabric = (fabric: string) => {
    setSelectedFabrics(prev => 
      prev.includes(fabric) ? prev.filter(f => f !== fabric) : [...prev, fabric]
    );
  };

  const content = (
    <div className="flex flex-col h-full bg-white text-Primary-950">
      <div className="p-4 border-b border-Primary-200 flex justify-between items-center">
        <h2 className="text-xl font-playfair font-semibold">Filters</h2>
        <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-Primary-950">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 overflow-y-auto flex-1 space-y-6">
        {/* Categories */}
        {!currentCategory && (
          <div>
            <h3 className="font-semibold mb-3 uppercase tracking-wider text-sm">Categories</h3>
            <div className="space-y-2">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  onClick={() => router.push(`/shop/${cat.slug}`)}
                  className="block text-left text-sm hover:text-Secondary-500 transition-colors"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Fabrics */}
        <div>
          <h3 className="font-semibold mb-3 uppercase tracking-wider text-sm">Fabric</h3>
          <div className="space-y-2">
            {['Banarasi', 'Kanjeevaram', 'Chiffon', 'Georgette', 'Cotton', 'Silk'].map(fabric => (
              <label key={fabric} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedFabrics.includes(fabric.toLowerCase())}
                  onChange={() => toggleFabric(fabric.toLowerCase())}
                  className="rounded border-Primary-300 text-Primary-950 focus:ring-Secondary-500"
                />
                <span className="text-sm">{fabric}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <h3 className="font-semibold mb-3 uppercase tracking-wider text-sm">Price Range</h3>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full px-3 py-2 border border-Primary-200 rounded text-sm focus:outline-none focus:border-Secondary-500"
            />
            <span>-</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-3 py-2 border border-Primary-200 rounded text-sm focus:outline-none focus:border-Secondary-500"
            />
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-Primary-200 grid grid-cols-2 gap-2 bg-Primary-50">
        <Button variant="ghost" onClick={clearFilters}>Clear All</Button>
        <Button variant="primary" onClick={applyFilters}>Apply</Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        className="lg:hidden flex items-center space-x-2 px-4 py-2 border border-Primary-200 rounded bg-white text-Primary-950 text-sm font-medium"
        onClick={() => setIsOpen(true)}
      >
        <Filter className="w-4 h-4" />
        <span>Filter</span>
      </button>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-Primary-950/50 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <div className="relative w-[300px] h-full shadow-xl z-50 transform transition-transform duration-300 translate-x-0">
            {content}
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-64 flex-shrink-0 sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto">
        {content}
      </div>
    </>
  );
}
