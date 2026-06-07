import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { CheckCircle, Truck, Package, ShieldCheck } from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const params = await searchParams;
  const token = params.token;

  if (!token) {
    notFound();
  }

  const supabase = createAdminClient();
  const { data: order } = await supabase
    .from('orders')
    .select('order_number, guest_email, status, payment_method, shipping_address_snapshot')
    .eq('order_token', token)
    .single();

  if (!order) {
    notFound();
  }

  return (
    <div className="bg-Primary-50 min-h-screen py-12 px-4 flex justify-center">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-sm border border-Primary-200 p-8 md:p-12 text-center">
        
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-playfair font-semibold text-Primary-950 mb-2">Order Confirmed!</h1>
        <p className="text-Primary-600 mb-8">
          Thank you for choosing Vastra. Your elegance is on its way.
        </p>

        <div className="bg-Primary-50 border border-Primary-200 rounded p-6 mb-8 text-left grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-Primary-500 mb-1">Order Number</p>
            <p className="font-semibold text-Primary-950">#{order.order_number}</p>
          </div>
          <div>
            <p className="text-sm text-Primary-500 mb-1">Payment Method</p>
            <p className="font-semibold text-Primary-950 uppercase">{order.payment_method}</p>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-Primary-500 mb-1">Email Confirmation Sent To</p>
            <p className="font-semibold text-Primary-950">{order.guest_email}</p>
          </div>
        </div>

        <div className="space-y-4 mb-8 text-left">
          <div className="flex items-start gap-4 p-4 border border-Primary-100 rounded">
            <Truck className="w-6 h-6 text-Secondary-600 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-Primary-950">Preparing for Dispatch</h3>
              <p className="text-sm text-Primary-600">Your order is currently being hand-packed by our artisans. We will notify you once it ships.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 border border-Primary-100 rounded">
            <Package className="w-6 h-6 text-Secondary-600 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-Primary-950">Track Your Order</h3>
              <p className="text-sm text-Primary-600">You can track the live status of your order at any time using your secure link.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href={`/order-tracking/${token}`}>
            <Button variant="primary" className="w-full sm:w-auto px-8 py-3">Track Order</Button>
          </Link>
          <Link href="/shop">
            <Button variant="secondary" className="w-full sm:w-auto px-8 py-3">Continue Shopping</Button>
          </Link>
        </div>

      </div>
    </div>
  );
}
