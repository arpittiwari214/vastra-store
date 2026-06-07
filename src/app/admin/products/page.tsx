import { getAdminServerClient, logAdminAction } from '@/lib/auth/rbac';
import Link from 'next/link';
import { Plus, Edit, Trash2, Eye, EyeOff, Archive } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export default async function AdminProductsPage() {
  const { supabase, user } = await getAdminServerClient();

  const { data: products, error } = await supabase
    .from('products')
    .select('*, categories(name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    return <div className="p-8 text-red-600">Failed to load products: {error.message}</div>;
  }

  async function softDeleteProduct(formData: FormData) {
    'use server';
    const { supabase, user: adminUser } = await getAdminServerClient();
    const id = formData.get('id') as string;
    
    await supabase.from('products').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    await logAdminAction(adminUser.id, 'DELETE_PRODUCT', `products:${id}`);
    
    revalidatePath('/admin/products');
  }

  async function toggleStatus(formData: FormData) {
    'use server';
    const { supabase, user: adminUser } = await getAdminServerClient();
    const id = formData.get('id') as string;
    const currentStatus = formData.get('status') as string;
    
    const newStatus = currentStatus === 'active' ? 'draft' : 'active';
    await supabase.from('products').update({ status: newStatus }).eq('id', id);
    await logAdminAction(adminUser.id, 'UPDATE_PRODUCT_STATUS', `products:${id}`, { new_status: newStatus });
    
    revalidatePath('/admin/products');
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Products Management</h1>
        <Link href="/admin/products/new" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products?.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded border border-gray-200"></div>
                      {product.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{product.sku}</td>
                  {/* @ts-ignore */}
                  <td className="px-6 py-4 text-gray-500">{product.categories?.name}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">₹{product.price}</td>
                  <td className="px-6 py-4">
                    <form action={toggleStatus}>
                      <input type="hidden" name="id" value={product.id} />
                      <input type="hidden" name="status" value={product.status} />
                      <button type="submit" className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        product.status === 'active' ? 'bg-green-100 text-green-800' : 
                        product.status === 'draft' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {product.status === 'active' ? <Eye className="w-3 h-3" /> : product.status === 'draft' ? <EyeOff className="w-3 h-3" /> : <Archive className="w-3 h-3" />}
                        {product.status.toUpperCase()}
                      </button>
                    </form>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/products/${product.id}`} className="text-gray-500 hover:text-blue-600 transition-colors">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <form action={softDeleteProduct}>
                        <input type="hidden" name="id" value={product.id} />
                        <button type="submit" className="text-gray-500 hover:text-red-600 transition-colors" onClick={(e) => {
                          if (!confirm('Are you sure you want to delete this product?')) e.preventDefault();
                        }}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products?.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            No products found.
          </div>
        )}
      </div>
    </div>
  );
}
