import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Package } from 'lucide-react';
import { redirect } from 'next/navigation';
import Image from 'next/image';

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      id, order_number, order_token, created_at, status, total_amount, payment_method,
      order_items (
        id, quantity, unit_price,
        products (name, images(url))
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-playfair font-semibold text-Primary-950">Order History</h1>

      {(!orders || orders.length === 0) ? (
        <div className="bg-white p-12 rounded-lg shadow-sm border border-Primary-200 text-center">
          <Package className="w-12 h-12 text-Primary-300 mx-auto mb-4" />
          <h2 className="text-lg font-medium text-Primary-950 mb-2">No orders yet</h2>
          <p className="text-Primary-600 mb-6">When you place an order, it will appear here.</p>
          <Link href="/shop" className="inline-block bg-Secondary-600 text-white px-6 py-2 rounded hover:bg-Secondary-700 transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            // @ts-ignore
            const firstItemImage = order.order_items?.[0]?.products?.images?.[0]?.url || 'https://via.placeholder.com/150';
            return (
              <div key={order.id} className="bg-white rounded-lg shadow-sm border border-Primary-200 overflow-hidden">
                <div className="bg-Primary-50 p-4 border-b border-Primary-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="text-sm text-Primary-600">Order Placed</p>
                    <p className="font-medium text-Primary-950">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-Primary-600">Total</p>
                    <p className="font-medium text-Primary-950">₹{order.total_amount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-Primary-600">Order #</p>
                    <p className="font-medium text-Primary-950">{order.order_number}</p>
                  </div>
                  <div className="text-right">
                    <Link href={`/order-tracking/${order.order_token}`} className="text-Secondary-600 hover:text-Secondary-700 text-sm font-medium">
                      View Status &rarr;
                    </Link>
                  </div>
                </div>
                
                <div className="p-6 flex items-center gap-6">
                  <div className="w-24 h-32 relative bg-Primary-50 rounded overflow-hidden flex-shrink-0">
                    <Image src={firstItemImage} alt="Product" fill className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="inline-block px-3 py-1 bg-Secondary-50 text-Secondary-700 text-xs font-medium rounded border border-Secondary-200 uppercase tracking-wide mb-2">
                      {order.status.replace('_', ' ')}
                    </div>
                    <p className="text-Primary-950 font-medium">
                      {/* @ts-ignore */}
                      {order.order_items?.[0]?.products?.name} 
                      {order.order_items.length > 1 && ` and ${order.order_items.length - 1} other item(s)`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
