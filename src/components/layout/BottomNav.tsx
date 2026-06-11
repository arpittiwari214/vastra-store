'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, ShoppingBag, Heart, User } from 'lucide-react';

const tabs = [
  { name: 'Home', href: '/', icon: House },
  { name: 'Shop', href: '/shop', icon: ShoppingBag },
  { name: 'Wishlist', href: '/account/wishlist', icon: Heart },
  { name: 'Account', href: '/account', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-neutral-200"
      style={{ height: 56 }}
      aria-label="Bottom navigation"
    >
      <div className="flex items-center justify-around h-full px-2">
        {tabs.map((tab) => {
          const active = isActive(tab.href);
          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                active ? 'text-primary-800' : 'text-neutral-400'
              }`}
            >
              <tab.icon
                className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[1.5]'}`}
              />
              <span
                className={`text-[10px] ${
                  active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
