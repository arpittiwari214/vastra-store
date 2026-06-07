'use client';

import { useCartStore } from '@/store/cart';
import { Breadcrumbs } from '@/components/shop/Breadcrumbs';
import { Trash2, ShieldCheck, Truck, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { useEffect, useState } from 'react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotals } = useCartStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const { subtotal, shipping, grandTotal, gstIncluded } = getTotals();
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <Breadcrumbs items={[{ label: 'Your Cart' }]} />

      <h1 className="text-3xl md:text-4xl font-playfair font-semibold text-Primary-950 mb-8">
        Shopping Cart
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-Primary-50 rounded-lg">
          <h2 className="text-2xl font-playfair font-semibold text-Primary-950 mb-4">Your cart is empty</h2>
          <p className="text-Primary-600 mb-8 max-w-md mx-auto">
            Looks like you haven't added any elegant sarees to your cart yet. Discover our latest collections.
          </p>
          <Link href="/shop">
            <Button variant="primary" className="px-8 py-3 text-lg">Browse Collections</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Cart Items List */}
          <div className="flex-1 space-y-6">
            <div className="hidden md:grid grid-cols-12 gap-4 text-sm font-medium text-Primary-600 uppercase tracking-wider border-b border-Primary-200 pb-4">
              <div className="col-span-6">Product</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-3 text-right">Total</div>
            </div>

            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.cartItemId} className="grid grid-cols-1 md:grid-cols-12 gap-4 md:items-center py-4 border-b border-Primary-100">
                  {/* Product Info */}
                  <div className="col-span-1 md:col-span-6 flex gap-4">
                    <div className="relative w-24 h-32 flex-shrink-0 bg-Primary-50 rounded overflow-hidden">
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <Link href={`/product/${item.slug}`} className="font-playfair font-medium text-lg text-Primary-950 hover:text-Secondary-600">
                        {item.name}
                      </Link>
                      {item.color && <p className="text-sm text-Primary-600 mt-1">Color: {item.color}</p>}
                      <p className="text-sm text-Primary-950 font-medium mt-1">{formatPrice(item.price)}</p>
                      <button 
                        onClick={() => removeItem(item.cartItemId)}
                        className="text-sm text-Primary-400 hover:text-red-500 transition-colors flex items-center gap-1 mt-3 w-fit"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="col-span-1 md:col-span-3 flex md:justify-center items-center mt-2 md:mt-0">
                    <div className="flex items-center border border-Primary-200 rounded">
                      <button 
                        className="px-3 py-1.5 text-Primary-600 hover:bg-Primary-50 transition-colors"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      >-</button>
                      <span className="w-10 text-center font-medium text-Primary-950">{item.quantity}</span>
                      <button 
                        className="px-3 py-1.5 text-Primary-600 hover:bg-Primary-50 transition-colors"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      >+</button>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="col-span-1 md:col-span-3 flex md:justify-end items-center mt-2 md:mt-0">
                    <span className="font-semibold text-lg text-Primary-950 hidden md:block">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    <span className="font-semibold text-Primary-950 md:hidden ml-auto">
                      Total: {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-[380px] flex-shrink-0">
            <div className="bg-Primary-50 p-6 md:p-8 rounded-lg sticky top-24">
              <h2 className="text-xl font-playfair font-semibold text-Primary-950 mb-6">Order Summary</h2>
              
              {/* Free Shipping Tracker */}
              {amountToFreeShipping > 0 ? (
                <div className="mb-6 p-4 bg-white rounded border border-Primary-200 text-sm">
                  <div className="flex items-center gap-2 text-Primary-700 mb-2">
                    <Truck className="w-4 h-4" />
                    <span>You are <strong>{formatPrice(amountToFreeShipping)}</strong> away from Free Shipping!</span>
                  </div>
                  <div className="w-full bg-Primary-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-Secondary-500 h-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }} 
                    />
                  </div>
                </div>
              ) : (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded text-sm text-green-800 flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  <span className="font-medium">Congratulations! You've unlocked Free Shipping.</span>
                </div>
              )}

              <div className="space-y-4 mb-6 border-b border-Primary-200 pb-6">
                <div className="flex justify-between items-center text-Primary-700">
                  <span>Subtotal</span>
                  <span className="font-medium text-Primary-950">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between items-center text-Primary-700">
                  <span>Estimated Shipping</span>
                  <span className="font-medium text-Primary-950">{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-Primary-500">
                  <span>Taxes (GST included)</span>
                  <span>{formatPrice(gstIncluded)}</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-8">
                <span className="font-playfair font-semibold text-2xl text-Primary-950">Total</span>
                <span className="font-semibold text-2xl text-Primary-950">{formatPrice(grandTotal)}</span>
              </div>

              <Link href="/checkout" className="block w-full mb-4">
                <Button variant="primary" className="w-full text-lg uppercase tracking-wide flex items-center justify-center gap-2 py-4">
                  Proceed to Checkout <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              
              <Link href="/shop" className="block text-center text-sm font-medium text-Primary-600 hover:text-Secondary-600 transition-colors">
                Continue Shopping
              </Link>

              <div className="mt-8 pt-6 border-t border-Primary-200 flex items-center justify-center gap-2 text-sm text-Primary-600">
                <ShieldCheck className="w-5 h-5 text-Secondary-500" />
                <span>Secure Checkout. 100% Authentic Products.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
