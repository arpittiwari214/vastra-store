import { getAdminServerClient, logAdminAction } from '@/lib/auth/rbac';
import Link from 'next/link';
import { Eye, RotateCcw } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { Button } from '@/components/ui/Button';

export default async function AdminReturnsPage() {
  const { supabase, user } = await getAdminServerClient();

  const { data: returns, error } = await supabase
    .from('returns')
    .select(`
      id, rma_number, status, created_at, reason,
      orders ( order_number, total_amount ),
      users ( email, first_name, last_name )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    return <div className="p-8 text-red-600">Failed to load returns: {error.message}</div>;
  }

  async function updateReturnStatus(formData: FormData) {
    'use server';
    const { supabase, user: adminUser } = await getAdminServerClient();
    const returnId = formData.get('returnId') as string;
    const newStatus = formData.get('status') as string;
    const orderId = formData.get('orderId') as string;
    
    // 1. Update Return Status
    await supabase.from('returns').update({ status: newStatus }).eq('id', returnId);
    
    // 2. Sync Order Status if necessary
    if (newStatus === 'return_approved' || newStatus === 'refund_initiated' || newStatus === 'refunded') {
        await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    }
    
    await logAdminAction(adminUser.id, 'UPDATE_RETURN_STATUS', `returns:${returnId}`, { new_status: newStatus });
    revalidatePath('/admin/returns');
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'return_requested': return 'bg-yellow-100 text-yellow-800';
      case 'return_approved': return 'bg-blue-100 text-blue-800';
      case 'returned': return 'bg-indigo-100 text-indigo-800';
      case 'refund_initiated': return 'bg-purple-100 text-purple-800';
      case 'refunded': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Returns Management</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">RMA Number</th>
                <th className="px-6 py-4">Order #</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {returns?.map((ret) => {
                // @ts-ignore
                const customerName = ret.users ? `${ret.users.first_name} ${ret.users.last_name}` : 'Unknown';
                
                return (
                  <tr key={ret.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-medium text-gray-900">{ret.rma_number}</td>
                    {/* @ts-ignore */}
                    <td className="px-6 py-4 text-blue-600 font-medium">{ret.orders?.order_number}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{customerName}</div>
                      {/* @ts-ignore */}
                      <div className="text-gray-500 text-xs">{ret.users?.email}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate" title={ret.reason}>{ret.reason}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusColor(ret.status)}`}>
                        {ret.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <form action={updateReturnStatus} className="flex items-center justify-end gap-2">
                        <input type="hidden" name="returnId" value={ret.id} />
                        {/* @ts-ignore */}
                        <input type="hidden" name="orderId" value={ret.orders?.id} />
                        <select name="status" defaultValue={ret.status} className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500">
                          <option value="return_requested">Requested</option>
                          <option value="return_approved">Approve</option>
                          <option value="returned">Item Received</option>
                          <option value="refund_initiated">Init Refund</option>
                          <option value="refunded">Refunded</option>
                          <option value="rejected">Reject</option>
                        </select>
                        <Button type="submit" variant="secondary" className="px-2 py-1 text-xs">Save</Button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {returns?.length === 0 && (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <RotateCcw className="w-8 h-8 mb-3 text-gray-300" />
            No return requests found.
          </div>
        )}
      </div>
    </div>
  );
}
