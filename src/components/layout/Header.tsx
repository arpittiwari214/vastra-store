'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, Search, User, Heart, ShoppingBag, LogOut, Settings, Package } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { createClient } from '@/lib/supabase/client';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { MobileNav } from './MobileNav';
import { SearchOverlay } from './SearchOverlay';

export function Header() {
  const { openDrawer, getItemCount } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const supabase = createClient();
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsDropdownOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-Primary-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Mobile Menu & Search */}
            <div className="flex items-center gap-4 lg:hidden">
              <button
                className="text-Primary-950 p-2 -ml-2"
                onClick={() => setIsMobileNavOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6" />
              </button>
              <button
                className="text-Primary-950 p-2"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Open search"
              >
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
              <button
                className="hidden lg:block text-Primary-950 p-2 hover:text-Secondary-600 transition-colors"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Open search"
              >
                <Search className="w-5 h-5" />
              </button>
              
              {/* User Dropdown */}
              <div className="relative hidden lg:block">
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="text-Primary-950 p-2 hover:text-Secondary-600 transition-colors flex items-center"
                >
                  <User className="w-5 h-5" />
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border border-Primary-200 z-50">
                    {user ? (
                      <>
                        <div className="px-4 py-2 border-b border-Primary-100 text-sm">
                          <p className="font-medium text-Primary-950 truncate">{user.user_metadata?.full_name || user.email}</p>
                        </div>
                        <Link href="/account" onClick={() => setIsDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-Primary-700 hover:bg-Primary-50">
                          <User className="w-4 h-4" /> Dashboard
                        </Link>
                        <Link href="/account/orders" onClick={() => setIsDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-Primary-700 hover:bg-Primary-50">
                          <Package className="w-4 h-4" /> Orders
                        </Link>
                        <Link href="/account/settings" onClick={() => setIsDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-Primary-700 hover:bg-Primary-50">
                          <Settings className="w-4 h-4" /> Settings
                        </Link>
                        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-Primary-100">
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <Link href="/login" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 text-sm text-Primary-700 hover:bg-Primary-50">Sign In</Link>
                        <Link href="/signup" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 text-sm text-Primary-700 hover:bg-Primary-50">Create Account</Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              <Link href={user ? "/account/wishlist" : "/login"} className="text-Primary-950 p-2 hover:text-Secondary-600 transition-colors">
                <Heart className="w-5 h-5" />
              </Link>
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

      {/* Mobile Navigation Drawer */}
      <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />

      {/* Search Overlay */}
      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
