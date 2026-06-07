import { getAdminServerClient } from '@/lib/auth/rbac';
import Link from 'next/link';
import { Eye, Clock, CheckCircle, Package, Truck, XCircle } from 'lucide-react';

export default async function AdminOrdersPage() {
  const { supabase } = await getAdminServerClient();

  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id, order_number, created_at, status, total_amount, payment_status, payment_method, guest_email,
      users ( email, first_name, last_name )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    return <div className="p-8 text-red-600">Failed to load orders: {error.message}</div>;
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending_payment': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders?.map((order) => {
                // @ts-ignore
                const customerName = order.users ? `${order.users.first_name} ${order.users.last_name}` : 'Guest';
                // @ts-ignore
                const customerEmail = order.users ? order.users.email : order.guest_email;

                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{order.order_number}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{customerName}</div>
                      <div className="text-gray-500 text-xs">{customerEmail}</div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900">₹{order.total_amount}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium uppercase tracking-wide
                        ${order.payment_status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/admin/orders/${order.id}`} className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1">
                        <Eye className="w-4 h-4" /> View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {orders?.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            No orders found.
          </div>
        )}
      </div>
    </div>
  );
}
