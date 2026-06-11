'use client';

import React, { useEffect, useCallback } from 'react';
import Link from 'next/link';
import { X, User, Heart, Package, Info, Phone, HelpCircle, ChevronRight } from 'lucide-react';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

const categoryLinks = [
  { name: 'Banarasi', href: '/shop/banarasi' },
  { name: 'Kanjeevaram', href: '/shop/kanjeevaram' },
  { name: 'Chiffon', href: '/shop/chiffon' },
  { name: 'Georgette', href: '/shop/georgette' },
  { name: 'Cotton', href: '/shop/cotton' },
  { name: 'Tissue', href: '/shop/tissue' },
  { name: 'Net', href: '/shop/net' },
];

const accountLinks = [
  { name: 'Account', href: '/account', icon: User },
  { name: 'Wishlist', href: '/account/wishlist', icon: Heart },
  { name: 'Orders', href: '/account/orders', icon: Package },
];

const infoLinks = [
  { name: 'About Us', href: '/about', icon: Info },
  { name: 'Contact', href: '/contact', icon: Phone },
  { name: 'FAQs', href: '/faq', icon: HelpCircle },
];

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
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
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscape]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <nav
        className={`fixed top-0 left-0 z-50 h-full w-80 max-w-[85vw] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Mobile navigation"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex flex-col h-full overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-200">
            <Link
              href="/"
              onClick={onClose}
              className="font-serif text-2xl font-bold text-primary-950 tracking-wider"
            >
              VASTRA
            </Link>
            <button
              onClick={onClose}
              className="p-2 -mr-2 text-neutral-500 hover:text-primary-950 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Category Links */}
          <div className="px-6 py-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400 mb-4">
              Collections
            </p>
            <ul className="space-y-1">
              {categoryLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center justify-between py-3 text-sm font-medium text-primary-900 hover:text-secondary-600 transition-colors group"
                  >
                    <span className="tracking-wide">{link.name}</span>
                    <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-secondary-500 transition-colors" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mx-6 border-t border-neutral-100" />

          {/* Account Links */}
          <div className="px-6 py-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400 mb-4">
              Your Account
            </p>
            <ul className="space-y-1">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center gap-3 py-3 text-sm text-neutral-700 hover:text-primary-950 transition-colors"
                  >
                    <link.icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mx-6 border-t border-neutral-100" />

          {/* Info Links */}
          <div className="px-6 py-6">
            <ul className="space-y-1">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center gap-3 py-3 text-sm text-neutral-700 hover:text-primary-950 transition-colors"
                  >
                    <link.icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom spacer */}
          <div className="mt-auto px-6 py-6 border-t border-neutral-100">
            <p className="text-xs text-neutral-400 text-center">
              &copy; {new Date().getFullYear()} Vastra
            </p>
          </div>
        </div>
      </nav>
    </>
  );
}
