'use client';

import { useCartStore } from '@/store/cart';
import { X, Trash2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { useEffect, useState } from 'react';

export function CartDrawer() {
  const { isDrawerOpen, closeDrawer, items, updateQuantity, removeItem, getTotals } = useCartStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const { subtotal, shipping, grandTotal } = getTotals();
  const freeShippingThreshold = 2999;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      {/* Backdrop */}
      {isDrawerOpen && (
        <div 
          className="fixed inset-0 bg-Primary-950/40 backdrop-blur-sm z-50 transition-opacity"
          onClick={closeDrawer}
        />
      )}

      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b border-Primary-200">
          <h2 className="text-xl font-playfair font-semibold text-Primary-950 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" /> Shopping Cart
          </h2>
          <button onClick={closeDrawer} className="p-2 text-Primary-500 hover:text-Primary-950 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="bg-Primary-50 p-3 text-center text-sm border-b border-Primary-100">
            {amountToFreeShipping > 0 ? (
              <p>Add <span className="font-semibold text-Secondary-600">{formatPrice(amountToFreeShipping)}</span> more for <strong>FREE SHIPPING</strong></p>
            ) : (
              <p className="font-semibold text-Secondary-600">You unlocked FREE SHIPPING!</p>
            )}
            <div className="w-full bg-Primary-200 h-1.5 mt-2 rounded-full overflow-hidden">
              <div 
                className="bg-Secondary-500 h-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }} 
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-Primary-500 space-y-4">
              <ShoppingBag className="w-12 h-12 opacity-20" />
              <p>Your cart is empty.</p>
              <Button variant="primary" onClick={closeDrawer} className="mt-4">
                Continue Shopping
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.cartItemId} className="flex gap-4 bg-white">
                <div className="relative w-20 h-28 flex-shrink-0 bg-Primary-50 rounded overflow-hidden">
                  <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <Link href={`/product/${item.slug}`} onClick={closeDrawer} className="font-medium text-Primary-950 hover:text-Secondary-600 line-clamp-1">
                        {item.name}
                      </Link>
                      <button onClick={() => removeItem(item.cartItemId)} className="text-Primary-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.color && <p className="text-xs text-Primary-500 mt-1">Color: {item.color}</p>}
                    <p className="font-semibold text-Primary-950 mt-1">{formatPrice(item.price)}</p>
                  </div>
                  <div className="flex items-center border border-Primary-200 rounded w-max mt-2">
                    <button 
                      className="px-2 py-1 text-Primary-600 hover:bg-Primary-50 transition-colors"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                    >-</button>
                    <span className="w-8 text-center text-sm font-medium text-Primary-950">{item.quantity}</span>
                    <button 
                      className="px-2 py-1 text-Primary-600 hover:bg-Primary-50 transition-colors"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                    >+</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 border-t border-Primary-200 bg-white">
            <div className="flex justify-between items-center mb-2 text-sm text-Primary-600">
              <span>Subtotal</span>
              <span className="font-medium text-Primary-950">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center mb-4 text-sm text-Primary-600">
              <span>Shipping</span>
              <span className="font-medium text-Primary-950">{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between items-end mb-6">
              <span className="font-playfair font-semibold text-lg text-Primary-950">Total</span>
              <div className="text-right">
                <span className="font-semibold text-xl text-Primary-950">{formatPrice(grandTotal)}</span>
                <p className="text-xs text-Primary-500 mt-0.5">Tax included. Shipping calculated at checkout.</p>
              </div>
            </div>
            <Link href="/cart" onClick={closeDrawer}>
              <Button variant="secondary" className="w-full mb-2">View Cart</Button>
            </Link>
            <Link href="/checkout" onClick={closeDrawer}>
              <Button variant="primary" className="w-full text-lg uppercase tracking-wide">Checkout</Button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
