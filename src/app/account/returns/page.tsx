import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { RotateCcw, Package, ArrowRight } from 'lucide-react';

const RETURN_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  requested: { label: 'Requested', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  pickup_scheduled: { label: 'Pickup Scheduled', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  picked_up: { label: 'Picked Up', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  received: { label: 'Received', color: 'bg-teal-100 text-teal-800 border-teal-200' },
  refund_initiated: { label: 'Refund Initiated', color: 'bg-green-100 text-green-800 border-green-200' },
  refunded: { label: 'Refunded', color: 'bg-green-100 text-green-800 border-green-200' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800 border-red-200' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800 border-gray-200' },
};

export default async function ReturnsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: returns } = await supabase
    .from('returns')
    .select(`
      id, return_number, reason, status, created_at, refund_amount,
      orders (
        id, order_number
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-playfair font-semibold text-Primary-950">Return Requests</h1>

      {(!returns || returns.length === 0) ? (
        <div className="bg-white p-12 rounded-lg shadow-sm border border-Primary-200 text-center">
          <RotateCcw className="w-12 h-12 text-Primary-300 mx-auto mb-4" />
          <h2 className="text-lg font-medium text-Primary-950 mb-2">No return requests</h2>
          <p className="text-Primary-600 mb-6">You haven&apos;t requested any returns yet. You can request a return from your order details page within 7 days of delivery.</p>
          <Link href="/account/orders" className="inline-block bg-Secondary-600 text-white px-6 py-2 rounded hover:bg-Secondary-700 transition-colors">
            View Orders
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {returns.map((returnItem) => {
            const statusConfig = RETURN_STATUS_CONFIG[returnItem.status] || RETURN_STATUS_CONFIG.requested;
            // @ts-ignore
            const orderNumber = returnItem.orders?.order_number;
            // @ts-ignore
            const orderId = returnItem.orders?.id;

            return (
              <div key={returnItem.id} className="bg-white rounded-lg shadow-sm border border-Primary-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Package className="w-5 h-5 text-Primary-400" />
                        <h3 className="font-semibold text-Primary-950">
                          Return #{returnItem.return_number}
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${statusConfig.color}`}>
                          {statusConfig.label}
                        </span>
                      </div>

                      <div className="ml-8 space-y-1 text-sm text-Primary-600">
                        <p>
                          <span className="text-Primary-400">Order:</span>{' '}
                          {orderId ? (
                            <Link
                              href={`/account/orders/${orderId}`}
                              className="text-Secondary-600 hover:text-Secondary-700 font-medium"
                            >
                              #{orderNumber}
                            </Link>
                          ) : (
                            <span>#{orderNumber || 'N/A'}</span>
                          )}
                        </p>
                        <p>
                          <span className="text-Primary-400">Reason:</span>{' '}
                          <span className="text-Primary-700">{returnItem.reason}</span>
                        </p>
                        <p>
                          <span className="text-Primary-400">Requested:</span>{' '}
                          {new Date(returnItem.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                        {returnItem.refund_amount && (
                          <p>
                            <span className="text-Primary-400">Refund Amount:</span>{' '}
                            <span className="font-medium text-Primary-950">₹{returnItem.refund_amount}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {orderId && (
                      <Link
                        href={`/account/orders/${orderId}`}
                        className="text-sm text-Secondary-600 hover:text-Secondary-700 font-medium flex items-center gap-1 flex-shrink-0 transition-colors"
                      >
                        View Order
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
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
