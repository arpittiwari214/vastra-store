import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Package, CheckCircle, Truck, Clock, RotateCcw } from 'lucide-react';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  processing: { label: 'Processing', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800 border-green-200' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800 border-red-200' },
  refunded: { label: 'Refunded', color: 'bg-gray-100 text-gray-800 border-gray-200' },
};

const TIMELINE_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
];

function getStepIndex(status: string): number {
  const index = TIMELINE_STEPS.findIndex(s => s.key === status);
  return index >= 0 ? index : 0;
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        id, quantity, unit_price, total_price,
        products (
          id, name, slug,
          images (url, alt_text)
        )
      )
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error || !order) {
    redirect('/account/orders');
  }

  const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === 'cancelled' || order.status === 'refunded';

  // Check if return is eligible (delivered within 7 days)
  const isDelivered = order.status === 'delivered';
  const deliveredDate = order.delivered_at ? new Date(order.delivered_at) : new Date(order.updated_at);
  const daysSinceDelivered = Math.floor((Date.now() - deliveredDate.getTime()) / (1000 * 60 * 60 * 24));
  const canReturn = isDelivered && daysSinceDelivered <= 7;

  // Parse shipping address snapshot
  const shippingAddress = typeof order.shipping_address === 'string'
    ? JSON.parse(order.shipping_address)
    : order.shipping_address;

  // Calculate breakdown
  const subtotal = order.order_items?.reduce(
    (sum: number, item: any) => sum + (item.unit_price * item.quantity), 0
  ) || 0;
  const shipping = order.shipping_amount || 0;
  const gst = order.gst_amount || 0;
  const discount = order.discount_amount || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/account/orders"
            className="text-Primary-500 hover:text-Primary-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-playfair font-semibold text-Primary-950">
              Order #{order.order_number}
            </h1>
            <p className="text-sm text-Primary-500 mt-1">
              Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>
        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${statusConfig.color}`}>
          {statusConfig.label}
        </span>
      </div>

      {/* Status Timeline */}
      {!isCancelled && (
        <div className="bg-white rounded-lg shadow-sm border border-Primary-200 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-Primary-500 mb-6">Order Progress</h2>
          <div className="flex items-center justify-between">
            {TIMELINE_STEPS.map((step, index) => {
              const Icon = step.icon;
              const isComplete = index <= currentStep;
              const isCurrent = index === currentStep;
              return (
                <div key={step.key} className="flex-1 flex flex-col items-center relative">
                  {/* Connector line */}
                  {index > 0 && (
                    <div
                      className={`absolute top-5 right-1/2 w-full h-0.5 -translate-y-1/2 ${
                        index <= currentStep ? 'bg-Secondary-500' : 'bg-Primary-200'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                      isCurrent
                        ? 'bg-Secondary-600 border-Secondary-600 text-white'
                        : isComplete
                        ? 'bg-Secondary-100 border-Secondary-500 text-Secondary-700'
                        : 'bg-white border-Primary-200 text-Primary-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`mt-2 text-xs font-medium text-center ${
                    isComplete ? 'text-Primary-950' : 'text-Primary-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-Primary-200 overflow-hidden">
          <div className="p-6 border-b border-Primary-100">
            <h2 className="text-lg font-semibold text-Primary-950">Order Items</h2>
          </div>
          <div className="divide-y divide-Primary-100">
            {order.order_items?.map((item: any) => {
              const product = item.products;
              const imageUrl = product?.images?.[0]?.url || 'https://via.placeholder.com/120';
              return (
                <div key={item.id} className="p-6 flex gap-4">
                  <div className="w-20 h-24 relative bg-Primary-50 rounded overflow-hidden flex-shrink-0">
                    <Image
                      src={imageUrl}
                      alt={product?.name || 'Product'}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    {product?.slug ? (
                      <Link
                        href={`/product/${product.slug}`}
                        className="font-medium text-Primary-950 hover:text-Secondary-600 transition-colors"
                      >
                        {product?.name || 'Product'}
                      </Link>
                    ) : (
                      <p className="font-medium text-Primary-950">{product?.name || 'Product'}</p>
                    )}
                    <p className="text-sm text-Primary-500 mt-1">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-Primary-950">₹{item.unit_price * item.quantity}</p>
                    {item.quantity > 1 && (
                      <p className="text-xs text-Primary-400">₹{item.unit_price} each</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-Primary-200 p-6">
            <h2 className="text-lg font-semibold text-Primary-950 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-Primary-600">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {shipping > 0 && (
                <div className="flex justify-between text-Primary-600">
                  <span>Shipping</span>
                  <span>₹{shipping}</span>
                </div>
              )}
              {shipping === 0 && (
                <div className="flex justify-between text-Primary-600">
                  <span>Shipping</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>
              )}
              {gst > 0 && (
                <div className="flex justify-between text-Primary-600">
                  <span>GST</span>
                  <span>₹{gst}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="border-t border-Primary-100 pt-3 flex justify-between font-semibold text-Primary-950 text-base">
                <span>Total</span>
                <span>₹{order.total_amount}</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-Primary-100">
              <p className="text-xs text-Primary-400 uppercase tracking-wider font-medium">Payment Method</p>
              <p className="text-sm text-Primary-700 mt-1 capitalize">{order.payment_method?.replace('_', ' ') || 'N/A'}</p>
            </div>
          </div>

          {/* Shipping Address */}
          {shippingAddress && (
            <div className="bg-white rounded-lg shadow-sm border border-Primary-200 p-6">
              <h2 className="text-lg font-semibold text-Primary-950 mb-4">Shipping Address</h2>
              <div className="text-sm text-Primary-700 space-y-1">
                <p className="font-medium text-Primary-950">{shippingAddress.full_name}</p>
                {shippingAddress.phone_number && (
                  <p className="text-Primary-500">{shippingAddress.phone_number}</p>
                )}
                <p>{shippingAddress.address_line1}</p>
                {shippingAddress.address_line2 && <p>{shippingAddress.address_line2}</p>}
                {shippingAddress.landmark && <p>Landmark: {shippingAddress.landmark}</p>}
                <p>{shippingAddress.city}, {shippingAddress.state}</p>
                <p>PIN: {shippingAddress.pincode}</p>
              </div>
            </div>
          )}

          {/* Return Button */}
          {canReturn && (
            <Link
              href={`/account/returns?order=${order.id}`}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-Primary-50 border border-Primary-300 rounded-lg text-sm font-medium text-Primary-700 hover:bg-Primary-100 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Request Return
            </Link>
          )}
        </div>
      </div>

      {/* Back Link */}
      <div className="pt-4">
        <Link
          href="/account/orders"
          className="text-sm text-Secondary-600 hover:text-Secondary-700 font-medium flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Orders
        </Link>
      </div>
    </div>
  );
}
