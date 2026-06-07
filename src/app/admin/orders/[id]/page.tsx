import { getAdminServerClient, logAdminAction } from '@/lib/auth/rbac';
import { notFound } from 'next/navigation';
import { Truck, Package, Clock, CheckCircle, CreditCard, User, MapPin } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { Button } from '@/components/ui/Button';

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const { supabase, user } = await getAdminServerClient();
  const orderId = params.id;

  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        products (name, sku, images(url))
      ),
      users ( email, first_name, last_name, phone_number )
    `)
    .eq('id', orderId)
    .single();

  if (error || !order) {
    notFound();
  }

  // Server Action to update status
  async function updateStatus(formData: FormData) {
    'use server';
    const { supabase, user: adminUser } = await getAdminServerClient();
    const newStatus = formData.get('status') as string;
    
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    await logAdminAction(adminUser.id, 'UPDATE_ORDER_STATUS', `orders:${orderId}`, { old_status: order.status, new_status: newStatus });
    
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/admin/orders`);
  }

  const shipping = order.shipping_address as any;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.order_number}</h1>
          <p className="text-gray-500 mt-1">{new Date(order.created_at).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="px-4 py-2 bg-gray-100 rounded-md font-semibold text-gray-800 uppercase tracking-wider text-sm border border-gray-200">
            {order.status}
          </span>
          <form action={updateStatus} className="flex items-center gap-2">
            <select name="status" className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="pending_payment" disabled>Pending Payment</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="return_requested">Return Requested</option>
            </select>
            <Button type="submit" variant="primary" className="py-2 text-sm">Update</Button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gray-50 font-semibold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5" /> Order Items
            </div>
            <div className="divide-y divide-gray-200">
              {order.order_items.map((item: any) => (
                <div key={item.id} className="p-4 flex gap-4">
                  <div className="w-20 h-24 bg-gray-100 rounded border border-gray-200 flex-shrink-0">
                    {/* Image placeholder for simplicity in admin */}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{item.products.name}</h4>
                    <p className="text-sm text-gray-500 mb-2">SKU: {item.products.sku}</p>
                    <div className="flex justify-between items-center text-sm">
                      <span>₹{item.unit_price} x {item.quantity}</span>
                      <span className="font-semibold text-gray-900">₹{(item.unit_price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-gray-50 border-t border-gray-200">
              <div className="flex justify-end gap-12 text-sm">
                <div className="space-y-2 text-right text-gray-500">
                  <p>Subtotal</p>
                  <p>Shipping</p>
                  <p>GST</p>
                  <p className="font-bold text-gray-900 text-lg mt-2">Grand Total</p>
                </div>
                <div className="space-y-2 text-right font-medium text-gray-900">
                  <p>₹{order.subtotal}</p>
                  <p>₹{order.shipping_fee}</p>
                  <p>₹{order.gst_amount}</p>
                  <p className="font-bold text-gray-900 text-lg mt-2">₹{order.total_amount}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Customer & Shipping */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gray-50 font-semibold text-gray-900 flex items-center gap-2">
              <User className="w-5 h-5" /> Customer Details
            </div>
            <div className="p-4 space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Name</p>
                <p className="font-medium text-gray-900">{order.users ? `${order.users.first_name} ${order.users.last_name}` : shipping?.full_name}</p>
              </div>
              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-medium text-blue-600">{order.guest_email}</p>
              </div>
              <div>
                <p className="text-gray-500">Account Type</p>
                <p className="font-medium text-gray-900">{order.user_id ? 'Registered User' : 'Guest Checkout'}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gray-50 font-semibold text-gray-900 flex items-center gap-2">
              <MapPin className="w-5 h-5" /> Shipping Address
            </div>
            <div className="p-4 text-sm text-gray-700 leading-relaxed">
              <p className="font-medium text-gray-900">{shipping?.full_name}</p>
              <p>{shipping?.phone_number}</p>
              <p className="mt-2">{shipping?.address_line1}</p>
              {shipping?.address_line2 && <p>{shipping?.address_line2}</p>}
              <p>{shipping?.city}, {shipping?.state} {shipping?.pincode}</p>
              <p>India</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gray-50 font-semibold text-gray-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5" /> Payment Details
            </div>
            <div className="p-4 space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Method</p>
                <p className="font-medium text-gray-900 uppercase">{order.payment_method}</p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <p className={`font-medium uppercase ${order.payment_status === 'confirmed' ? 'text-green-600' : 'text-yellow-600'}`}>
                  {order.payment_status}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Tracking Token</p>
                <p className="font-mono text-xs bg-gray-100 p-1 rounded mt-1 break-all">{order.order_token}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
