import { createAdminClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';
import Image from 'next/image';

export default async function OrderTrackingPage({ params }: { params: Promise<{ token: string }> }) {
  const resolvedParams = await params;
  const token = resolvedParams.token;

  const supabase = createAdminClient();

  const { data: order } = await supabase
    .from('orders')
    .select(`
      order_number, 
      created_at, 
      status, 
      total_amount, 
      payment_method, 
      shipping_address_snapshot,
      order_items (
        id, quantity, unit_price, total_price,
        products (name, images(url))
      )
    `)
    .eq('order_token', token)
    .single();

  if (!order) {
    notFound();
  }

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const address = order.shipping_address_snapshot as any;
  const maskedName = address.fullName.split(' ').map((n: string, i: number) => i === 0 ? n : n.charAt(0) + '.').join(' ');

  // Mapping status to stepper
  const steps = [
    { key: 'pending_payment', label: 'Payment', icon: Clock },
    { key: 'payment_confirmed', label: 'Confirmed', icon: CheckCircle },
    { key: 'processing', label: 'Processing', icon: Package },
    { key: 'shipped', label: 'Shipped', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle },
  ];

  const getStepIndex = (status: string) => {
    if (status === 'pending_confirmation') return 1; // COD
    const idx = steps.findIndex(s => s.key === status);
    return idx === -1 ? 0 : idx; // Fallback
  };

  const currentIndex = getStepIndex(order.status);

  return (
    <div className="bg-Primary-50 min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-sm border border-Primary-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-playfair font-semibold text-Primary-950">Order #{order.order_number}</h1>
              <p className="text-Primary-600 text-sm mt-1">Placed on {new Date(order.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-Secondary-50 text-Secondary-700 text-sm font-medium rounded border border-Secondary-200 uppercase tracking-wide">
                {order.status.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Timeline Stepper */}
          <div className="relative pt-8 pb-4">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-Primary-100 -translate-y-1/2 rounded" />
            <div 
              className="absolute top-1/2 left-0 h-1 bg-Secondary-500 -translate-y-1/2 rounded transition-all duration-500" 
              style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
            />
            <div className="relative flex justify-between">
              {steps.map((step, idx) => {
                const isCompleted = idx <= currentIndex;
                const Icon = step.icon;
                return (
                  <div key={step.key} className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-colors ${isCompleted ? 'bg-Secondary-500 text-white shadow-md' : 'bg-white border-2 border-Primary-200 text-Primary-400'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`mt-2 text-xs sm:text-sm font-medium ${isCompleted ? 'text-Primary-950' : 'text-Primary-400'}`}>{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Items */}
          <div className="md:col-span-2 bg-white p-6 md:p-8 rounded-lg shadow-sm border border-Primary-200">
            <h2 className="text-lg font-playfair font-semibold text-Primary-950 mb-6">Items in your order</h2>
            <div className="space-y-6">
              {order.order_items.map((item: any) => {
                // @ts-ignore
                const imageUrl = item.products.images?.[0]?.url || 'https://via.placeholder.com/150';
                return (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-24 relative bg-Primary-50 rounded overflow-hidden flex-shrink-0">
                      <Image src={imageUrl} alt={item.products.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-Primary-950">{item.products.name}</h3>
                      <p className="text-sm text-Primary-600 mt-1">Qty: {item.quantity}</p>
                      <p className="font-medium text-Primary-950 mt-2">{formatPrice(item.unit_price)}</p>
                    </div>
                    <div className="text-right font-semibold text-Primary-950">
                      {formatPrice(item.total_price)}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-Primary-200 mt-6 pt-6 flex justify-between items-center">
              <span className="font-medium text-Primary-700">Grand Total</span>
              <span className="text-xl font-semibold text-Primary-950">{formatPrice(order.total_amount)}</span>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-Primary-200">
              <h2 className="text-lg font-playfair font-semibold text-Primary-950 mb-4">Shipping Details</h2>
              <div className="text-sm text-Primary-700 space-y-1">
                <p className="font-medium text-Primary-950">{maskedName}</p>
                <p>*** Masked Address ***</p>
                <p>{address.city}, {address.state}</p>
                <p>PIN: {address.pincode}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-Primary-200">
              <h2 className="text-lg font-playfair font-semibold text-Primary-950 mb-4">Payment Method</h2>
              <div className="flex items-center gap-3">
                <div className="w-12 h-8 bg-Primary-50 border border-Primary-200 rounded flex items-center justify-center text-xs font-bold text-Primary-600 uppercase">
                  {order.payment_method === 'razorpay' ? 'PREPAID' : 'COD'}
                </div>
                <span className="text-sm font-medium text-Primary-950">{order.payment_method === 'razorpay' ? 'Razorpay Secure' : 'Cash on Delivery'}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
