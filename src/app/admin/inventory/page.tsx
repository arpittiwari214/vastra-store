import { getAdminServerClient, logAdminAction } from '@/lib/auth/rbac';
import { revalidatePath } from 'next/cache';
import { AlertTriangle, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default async function AdminInventoryPage() {
  const { supabase, user } = await getAdminServerClient();

  const { data: inventoryItems, error } = await supabase
    .from('inventory')
    .select(`
      id, quantity, low_stock_threshold, variant_id,
      product_variants (
        id, sku, color,
        products ( name )
      )
    `)
    .order('quantity', { ascending: true });

  if (error) {
    return <div className="p-8 text-red-600">Failed to load inventory: {error.message}</div>;
  }

  async function adjustStock(formData: FormData) {
    'use server';
    const { supabase, user: adminUser } = await getAdminServerClient();
    const variantId = formData.get('variantId') as string;
    const currentQty = parseInt(formData.get('currentQty') as string, 10);
    const adjustment = parseInt(formData.get('adjustment') as string, 10);
    const reason = formData.get('reason') as string;

    const newQty = currentQty + adjustment;
    if (newQty < 0) throw new Error("Quantity cannot be negative");

    await supabase.from('inventory').update({ quantity: newQty }).eq('variant_id', variantId);
    
    await supabase.from('inventory_movements').insert({
      product_variant_id: variantId,
      previous_quantity: currentQty,
      new_quantity: newQty,
      change_amount: adjustment,
      reason: reason,
      admin_id: adminUser.id
    });

    await logAdminAction(adminUser.id, 'ADJUST_INVENTORY', `variant:${variantId}`, { change: adjustment, new_qty: newQty });
    revalidatePath('/admin/inventory');
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Product Variant</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Current Stock</th>
                <th className="px-6 py-4">Threshold</th>
                <th className="px-6 py-4 text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {inventoryItems?.map((item) => {
                // @ts-ignore
                const variant = item.product_variants;
                if (!variant) return null;
                const isLowStock = item.quantity <= item.low_stock_threshold;

                return (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {variant.products?.name} <span className="text-gray-500">({variant.color})</span>
                      {isLowStock && (
                        <span className="ml-2 inline-flex items-center gap-1 text-xs text-red-600 font-semibold bg-red-50 px-2 py-0.5 rounded border border-red-100">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">{variant.sku}</td>
                    <td className="px-6 py-4">
                      <span className={`font-bold text-lg ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                        {item.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{item.low_stock_threshold}</td>
                    <td className="px-6 py-4 text-right">
                      <form action={adjustStock} className="flex items-center justify-end gap-2">
                        <input type="hidden" name="variantId" value={variant.id} />
                        <input type="hidden" name="currentQty" value={item.quantity} />
                        <input type="hidden" name="reason" value="manual_adjustment" />
                        
                        <input 
                          type="number" 
                          name="adjustment" 
                          required 
                          placeholder="+/-" 
                          className="w-20 border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" 
                        />
                        <Button type="submit" variant="secondary" className="px-3 py-1 text-xs">Apply</Button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
