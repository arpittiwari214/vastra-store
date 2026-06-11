import React from 'react';
import Link from 'next/link';
import { Instagram, Facebook, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-neutral-50 border-t border-neutral-200 pt-16 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          
          {/* Brand Info */}
          <div>
            <Link href="/" className="font-serif text-2xl tracking-tight text-primary-950">
              VASTRA
            </Link>
            <p className="mt-4 text-sm text-neutral-600 leading-relaxed max-w-xs">
              Handwoven luxury ethnic wear, preserving generations of Indian craftsmanship and heritage weaves.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-semibold text-primary-950 uppercase tracking-wider">Shop</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/shop/banarasi" className="text-sm text-neutral-600 hover:text-primary-900">Banarasi Sarees</Link></li>
              <li><Link href="/shop/kanjeevaram" className="text-sm text-neutral-600 hover:text-primary-900">Kanjeevaram Sarees</Link></li>
              <li><Link href="/shop/chiffon" className="text-sm text-neutral-600 hover:text-primary-900">Chiffon &amp; Georgette</Link></li>
              <li><Link href="/shop/bridal" className="text-sm text-neutral-600 hover:text-primary-900">Bridal Trousseau</Link></li>
              <li><Link href="/collections" className="text-sm text-neutral-600 hover:text-primary-900">All Collections</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-sm font-semibold text-primary-950 uppercase tracking-wider">Customer Care</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/contact" className="text-sm text-neutral-600 hover:text-primary-900">Contact Us</Link></li>
              <li><Link href="/shipping" className="text-sm text-neutral-600 hover:text-primary-900">Shipping Policy</Link></li>
              <li><Link href="/returns" className="text-sm text-neutral-600 hover:text-primary-900">Returns &amp; Exchanges</Link></li>
              <li><Link href="/track-order" className="text-sm text-neutral-600 hover:text-primary-900">Track Order</Link></li>
              <li><Link href="/faq" className="text-sm text-neutral-600 hover:text-primary-900">FAQs</Link></li>
            </ul>
          </div>

          {/* Contact & Socials */}
          <div>
            <h3 className="text-sm font-semibold text-primary-950 uppercase tracking-wider">Connect</h3>
            <ul className="mt-4 space-y-3">
              <li className="text-sm text-neutral-600">hello@vastra.com</li>
              <li className="text-sm text-neutral-600">+91 98765 43210</li>
            </ul>
            <div className="mt-6 flex gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow us on Instagram"
                className="h-9 w-9 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-primary-950 hover:text-white transition-colors duration-200"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow us on Facebook"
                className="h-9 w-9 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-primary-950 hover:text-white transition-colors duration-200"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow us on X"
                className="h-9 w-9 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-primary-950 hover:text-white transition-colors duration-200"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>
          
        </div>
        
        <div className="mt-16 pt-8 border-t border-neutral-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-neutral-500">
            &copy; {new Date().getFullYear()} Vastra. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-neutral-500">
            <Link href="/privacy" className="hover:text-primary-900">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary-900">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
