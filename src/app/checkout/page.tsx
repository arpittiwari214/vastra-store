'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema, CheckoutFormData } from '@/lib/checkout/schema';
import { useCartStore } from '@/store/cart';
import { calculateOrderTotals } from '@/lib/checkout/calculations';
import { trackCheckoutStarted } from '@/lib/analytics';
import { ShieldCheck, ChevronDown, ChevronUp, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

// Utility to load script
const loadScript = (src: string) => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const { items, getTotals } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pincodeMessage, setPincodeMessage] = useState<string | null>(null);
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);
  const router = useRouter();

  // Totals from Zustand initially, but server will recalculate anyway
  const { grandTotal } = getTotals();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      country: 'India',
      addressType: 'home',
      paymentMethod: 'razorpay',
    },
    mode: 'onBlur',
  });

  const watchPincode = watch('pincode');

  useEffect(() => {
    setMounted(true);
    if (items.length > 0) {
      trackCheckoutStarted(grandTotal, items.reduce((sum, i) => sum + i.quantity, 0));
    }
  }, [items, grandTotal]);

  useEffect(() => {
    const checkPincode = async () => {
      if (watchPincode && watchPincode.length === 6) {
        setIsCheckingPincode(true);
        try {
          const res = await fetch('/api/checkout/verify-pincode', {
            method: 'POST',
            body: JSON.stringify({ pincode: watchPincode }),
          });
          const data = await res.json();
          setPincodeMessage(data.serviceable ? 'Delivery Available' : 'Currently not serviceable');
        } catch {
          setPincodeMessage('Error verifying PIN');
        } finally {
          setIsCheckingPincode(false);
        }
      } else {
        setPincodeMessage(null);
      }
    };
    checkPincode();
  }, [watchPincode]);

  const onSubmit = async (data: CheckoutFormData) => {
    setIsSubmitting(true);
    setGlobalError(null);

    const idempotencyKey = crypto.randomUUID();
    const payload = {
      idempotencyKey,
      formData: data,
      items: items.map(i => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
    };

    try {
      if (data.paymentMethod === 'cod') {
        const res = await fetch('/api/checkout/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        
        if (!result.success) {
          setGlobalError(result.message || 'Failed to place order.');
          setIsSubmitting(false);
          return;
        }

        router.push(`/checkout/success?token=${result.orderToken}`);
        
      } else {
        // Razorpay Flow
        const res = await fetch('/api/checkout/razorpay-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();

        if (!result.success) {
          setGlobalError(result.message || 'Failed to initialize payment.');
          setIsSubmitting(false);
          return;
        }

        const isLoaded = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
        if (!isLoaded) {
          setGlobalError('Failed to load Razorpay SDK. Please check your connection.');
          setIsSubmitting(false);
          return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_dummy',
          amount: result.amount * 100,
          currency: result.currency,
          name: 'Vastra',
          description: 'Luxury Ethnic Wear',
          order_id: result.razorpayOrderId,
          handler: async function (response: any) {
            const verifyRes = await fetch('/api/checkout/razorpay-verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              })
            });
            const verifyResult = await verifyRes.json();
            if (verifyResult.success) {
              router.push(`/checkout/success?token=${verifyResult.orderToken}`);
            } else {
              router.push('/checkout/failure?reason=SignatureVerificationFailed');
            }
          },
          prefill: {
            name: data.fullName,
            email: data.email,
            contact: data.phone
          },
          theme: {
            color: '#c4a661' // Secondary-500
          }
        };

        // @ts-ignore
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response: any) {
          console.error(response.error);
          router.push(`/checkout/failure?reason=${response.error.reason}`);
        });
        rzp.open();
        setIsSubmitting(false); // Enable form again if they close the modal
      }

    } catch (error) {
      setGlobalError('An unexpected error occurred. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center">
        <h1 className="text-3xl font-playfair font-semibold mb-4 text-Primary-950">Your cart is empty</h1>
        <Link href="/shop">
          <Button variant="primary">Return to Shop</Button>
        </Link>
      </div>
    );
  }

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const totals = calculateOrderTotals(items.map(i => ({ price: i.price, quantity: i.quantity, gstRate: i.gstRate })));

  return (
    <div className="bg-Primary-50 min-h-screen">
      <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row">
        
        {/* LEFT COLUMN: Form */}
        <div className="flex-1 px-4 py-8 lg:pr-12 lg:py-12 bg-white lg:min-h-screen border-r border-Primary-200">
          <Link href="/" className="font-playfair text-3xl font-bold text-Primary-950 tracking-wider mb-8 block hidden lg:block">
            VASTRA
          </Link>

          {globalError && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-md flex items-start gap-3 text-red-800">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{globalError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
            
            {/* Customer Information */}
            <section>
              <h2 className="text-xl font-playfair font-semibold text-Primary-950 mb-4">Contact Information</h2>
              <div className="space-y-4">
                <div>
                  <input {...register('email')} placeholder="Email address" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <input {...register('phone')} placeholder="Mobile phone number" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                </div>
              </div>
            </section>

            {/* Shipping Address */}
            <section>
              <h2 className="text-xl font-playfair font-semibold text-Primary-950 mb-4">Shipping Address</h2>
              <div className="space-y-4">
                <input type="hidden" {...register('country')} />
                
                <div>
                  <input {...register('fullName')} placeholder="Full Name" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                </div>

                <div>
                  <input {...register('addressLine1')} placeholder="Address Line 1" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                  {errors.addressLine1 && <p className="text-red-500 text-xs mt-1">{errors.addressLine1.message}</p>}
                </div>

                <div>
                  <input {...register('addressLine2')} placeholder="Address Line 2 (Apartment, suite, etc.)" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <input {...register('landmark')} placeholder="Landmark (Optional)" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                  </div>
                  <div className="relative">
                    <input {...register('pincode')} placeholder="PIN Code" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                    {isCheckingPincode && <Loader2 className="absolute right-3 top-3.5 w-5 h-5 animate-spin text-Primary-400" />}
                    {errors.pincode ? (
                      <p className="text-red-500 text-xs mt-1">{errors.pincode.message}</p>
                    ) : pincodeMessage ? (
                      <p className={`text-xs mt-1 ${pincodeMessage === 'Delivery Available' ? 'text-green-600' : 'text-red-500'}`}>{pincodeMessage}</p>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input {...register('city')} placeholder="City" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                    {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                  </div>
                  <div>
                    <input {...register('state')} placeholder="State" className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors" />
                    {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="home" {...register('addressType')} className="accent-Secondary-600 w-4 h-4" />
                    <span className="text-sm text-Primary-700">Home</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="work" {...register('addressType')} className="accent-Secondary-600 w-4 h-4" />
                    <span className="text-sm text-Primary-700">Work</span>
                  </label>
                </div>

                <div className="pt-2">
                  <textarea 
                    {...register('deliveryInstructions')} 
                    placeholder="Delivery Instructions (Optional, e.g. 'Leave with security guard')" 
                    className="w-full border border-Primary-300 rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-Secondary-500 focus:border-Secondary-500 transition-colors min-h-[80px]" 
                  />
                </div>

                <div className="pt-6 border-t border-Primary-200">
                  <h3 className="font-playfair font-semibold text-lg text-Primary-950 mb-4">Payment Method</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-4 border border-Primary-200 rounded cursor-pointer hover:bg-Primary-50 transition-colors">
                      <input type="radio" value="razorpay" {...register('paymentMethod')} className="accent-Secondary-600 w-4 h-4" />
                      <div>
                        <span className="block font-medium text-Primary-950">Pay Online (Razorpay)</span>
                        <span className="text-xs text-Primary-500">Credit Card, UPI, NetBanking</span>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-4 border border-Primary-200 rounded cursor-pointer hover:bg-Primary-50 transition-colors">
                      <input type="radio" value="cod" {...register('paymentMethod')} className="accent-Secondary-600 w-4 h-4" />
                      <div>
                        <span className="block font-medium text-Primary-950">Cash on Delivery</span>
                        <span className="text-xs text-Primary-500">Pay when your order arrives</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </section>

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full py-4 text-lg font-medium flex justify-center items-center gap-2"
              disabled={isSubmitting || pincodeMessage === 'Currently not serviceable'}
            >
              {isSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
              ) : (
                'Proceed to Payment'
              )}
            </Button>
            
            <div className="flex justify-center items-center gap-2 text-Primary-500 text-sm mt-4">
              <ShieldCheck className="w-4 h-4" /> Secure 256-bit SSL Encryption
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Order Summary (Sticky on Desktop, Accordion on Mobile) */}
        <div className="w-full lg:w-[480px] bg-Primary-50 lg:border-none border-b border-Primary-200">
          
          {/* Mobile Summary Toggle */}
          <div 
            className="lg:hidden flex justify-between items-center px-4 py-6 bg-Primary-100 border-y border-Primary-200 cursor-pointer"
            onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
          >
            <div className="flex items-center gap-2 text-Secondary-600 font-medium">
              <span>{isSummaryExpanded ? 'Hide' : 'Show'} order summary</span>
              {isSummaryExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
            <span className="font-semibold text-lg text-Primary-950">{formatPrice(totals.grandTotal)}</span>
          </div>

          <div className={`px-4 py-8 lg:px-8 lg:py-12 lg:sticky lg:top-0 ${isSummaryExpanded ? 'block' : 'hidden lg:block'}`}>
            <h2 className="text-xl font-playfair font-semibold text-Primary-950 mb-6 hidden lg:block">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
              {items.map((item) => (
                <div key={item.cartItemId} className="flex gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 bg-white border border-Primary-200 rounded overflow-hidden relative">
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-Primary-500 text-white text-xs font-medium rounded-full flex items-center justify-center shadow">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="font-medium text-Primary-950 text-sm line-clamp-1">{item.name}</p>
                    {item.color && <p className="text-xs text-Primary-500 mt-0.5">{item.color}</p>}
                  </div>
                  <div className="pt-1 text-right">
                    <p className="font-medium text-sm text-Primary-950">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-Primary-200 pt-6 space-y-3 text-sm text-Primary-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-Primary-950">{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-medium text-Primary-950">{totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping)}</span>
              </div>
              <div className="flex justify-between text-Primary-500">
                <span>Taxes (Included)</span>
                <span>{formatPrice(totals.gstIncluded)}</span>
              </div>
            </div>

            <div className="border-t border-Primary-200 mt-6 pt-6 flex justify-between items-center">
              <span className="text-lg text-Primary-950 font-medium">Total</span>
              <span className="text-2xl font-semibold text-Primary-950">{formatPrice(totals.grandTotal)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
