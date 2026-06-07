import React from 'react';
import Link from 'next/link';
import { Search, User, Heart, ShoppingBag, Menu } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-neutral-100">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Mobile Menu & Logo */}
        <div className="flex items-center lg:hidden">
          <button className="p-2 -ml-2 text-neutral-600 focus:outline-none">
            <Menu className="h-6 w-6" />
          </button>
          <Link href="/" className="ml-4 font-serif text-2xl tracking-tight text-primary-950">
            VASTRA
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex lg:items-center lg:gap-x-12">
          <Link href="/" className="font-serif text-3xl tracking-tight text-primary-950">
            VASTRA
          </Link>
          <nav className="flex gap-x-8">
            <Link href="/shop" className="text-sm font-medium text-neutral-600 hover:text-primary-950 transition-colors">
              Shop
            </Link>
            <Link href="/collections" className="text-sm font-medium text-neutral-600 hover:text-primary-950 transition-colors">
              Collections
            </Link>
            <Link href="/about" className="text-sm font-medium text-neutral-600 hover:text-primary-950 transition-colors">
              About
            </Link>
            <Link href="/blog" className="text-sm font-medium text-neutral-600 hover:text-primary-950 transition-colors">
              Journal
            </Link>
          </nav>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-x-4 sm:gap-x-6">
          <button className="text-neutral-600 hover:text-primary-950 transition-colors">
            <span className="sr-only">Search</span>
            <Search className="h-5 w-5" />
          </button>
          <Link href="/account" className="hidden sm:block text-neutral-600 hover:text-primary-950 transition-colors">
            <span className="sr-only">Account</span>
            <User className="h-5 w-5" />
          </Link>
          <Link href="/wishlist" className="hidden sm:block text-neutral-600 hover:text-primary-950 transition-colors">
            <span className="sr-only">Wishlist</span>
            <Heart className="h-5 w-5" />
          </Link>
          <Link href="/cart" className="group flex items-center p-2 -mr-2">
            <span className="sr-only">Cart</span>
            <ShoppingBag className="h-5 w-5 text-neutral-600 group-hover:text-primary-950 transition-colors" />
            <span className="ml-2 text-sm font-medium text-neutral-700">0</span>
          </Link>
        </div>
        
      </div>
    </header>
  );
}
