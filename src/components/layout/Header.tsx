'use client';

import React from 'react';
import Link from 'next/link';
import { Menu, Search, User, Heart, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { useEffect, useState } from 'react';

export function Header() {
  const { openDrawer, getItemCount } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-Primary-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Mobile Menu & Search */}
          <div className="flex items-center gap-4 lg:hidden">
            <button className="text-Primary-950 p-2 -ml-2">
              <Menu className="w-6 h-6" />
            </button>
            <button className="text-Primary-950 p-2">
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Logo */}
          <div className="flex-1 flex justify-center lg:justify-start">
            <Link href="/" className="font-playfair text-2xl lg:text-3xl font-bold text-Primary-950 tracking-wider">
              VASTRA
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-8 absolute left-1/2 -translate-x-1/2">
            <Link href="/shop/banarasi" className="text-Primary-800 hover:text-Secondary-600 font-medium tracking-wide transition-colors">
              BANARASI
            </Link>
            <Link href="/shop/kanjeevaram" className="text-Primary-800 hover:text-Secondary-600 font-medium tracking-wide transition-colors">
              KANJEEVARAM
            </Link>
            <Link href="/shop" className="text-Primary-800 hover:text-Secondary-600 font-medium tracking-wide transition-colors">
              NEW ARRIVALS
            </Link>
            <Link href="/shop" className="text-Primary-800 hover:text-Secondary-600 font-medium tracking-wide transition-colors">
              WEDDING
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 lg:gap-4">
            <button className="hidden lg:block text-Primary-950 p-2 hover:text-Secondary-600 transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <button className="hidden lg:block text-Primary-950 p-2 hover:text-Secondary-600 transition-colors">
              <User className="w-5 h-5" />
            </button>
            <button className="text-Primary-950 p-2 hover:text-Secondary-600 transition-colors">
              <Heart className="w-5 h-5" />
            </button>
            <button 
              className="text-Primary-950 p-2 hover:text-Secondary-600 transition-colors relative"
              onClick={openDrawer}
            >
              <ShoppingBag className="w-5 h-5" />
              {mounted && getItemCount() > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-Secondary-500 rounded-full">
                  {getItemCount()}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
