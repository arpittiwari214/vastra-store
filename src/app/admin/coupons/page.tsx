import { getSuperAdminServerClient, logAdminAction } from '@/lib/auth/rbac';
import { revalidatePath } from 'next/cache';
import { Ticket, Ban, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default async function AdminCouponsPage() {
  const { supabase, user } = await getSuperAdminServerClient();

  const { data: coupons, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return <div className="p-8 text-red-600">Failed to load coupons: {error.message}</div>;
  }

  async function toggleCoupon(formData: FormData) {
    'use server';
    const { supabase, user: adminUser } = await getSuperAdminServerClient();
    const id = formData.get('id') as string;
    const currentStatus = formData.get('active') === 'true';
    
    await supabase.from('coupons').update({ is_active: !currentStatus }).eq('id', id);
    await logAdminAction(adminUser.id, 'TOGGLE_COUPON_STATUS', `coupons:${id}`, { new_status: !currentStatus });
    
    revalidatePath('/admin/coupons');
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Coupons & Discounts</h1>
        <Button variant="primary" className="text-sm">Create Coupon</Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Code</th>
                <th className="px-6 py-4">Discount</th>
                <th className="px-6 py-4">Usage</th>
                <th className="px-6 py-4">Expires</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {coupons?.map((coupon) => {
                const isExpired = coupon.expires_at && new Date(coupon.expires_at) < new Date();
                
                return (
                  <tr key={coupon.id} className={`hover:bg-gray-50 transition-colors ${!coupon.is_active ? 'opacity-50' : ''}`}>
                    <td className="px-6 py-4 font-mono font-bold text-blue-600">{coupon.code}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `₹${coupon.discount_value}`}
                      {coupon.maximum_discount && <span className="text-xs text-gray-500 block">Up to ₹{coupon.maximum_discount}</span>}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {coupon.usage_count} / {coupon.usage_limit || '∞'}
                    </td>
                    <td className="px-6 py-4">
                      {coupon.expires_at ? (
                        <span className={isExpired ? 'text-red-600 font-medium' : 'text-gray-500'}>
                          {new Date(coupon.expires_at).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-gray-400">Never</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {coupon.is_active ? (
                        <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded font-semibold">
                          <CheckCircle className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-200 px-2 py-0.5 rounded font-semibold">
                          <Ban className="w-3 h-3" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <form action={toggleCoupon}>
                        <input type="hidden" name="id" value={coupon.id} />
                        <input type="hidden" name="active" value={String(coupon.is_active)} />
                        <button type="submit" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          {coupon.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {coupons?.length === 0 && (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <Ticket className="w-8 h-8 mb-3 text-gray-300" />
            No coupons found.
          </div>
        )}
      </div>
    </div>
  );
}
