import { getAdminServerClient } from '@/lib/auth/rbac';
import { ShoppingCart, Package, TrendingUp, AlertTriangle, ArrowLeftRight, Clock } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboard() {
  const { supabase, role } = await getAdminServerClient();

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  // 1. Today's Revenue & Monthly Revenue
  const { data: recentOrders } = await supabase
    .from('orders')
    .select('total_amount, created_at')
    .gte('created_at', startOfMonth)
    .in('status', ['confirmed', 'processing', 'shipped', 'delivered']);

  let todayRevenue = 0;
  let monthRevenue = 0;

  recentOrders?.forEach(order => {
    const amount = Number(order.total_amount);
    monthRevenue += amount;
    if (order.created_at >= startOfDay) {
      todayRevenue += amount;
    }
  });

  // 2. Pending Orders
  const { count: pendingCount } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .in('status', ['pending_payment', 'processing']);

  // 3. Return Requests
  const { count: returnCount } = await supabase
    .from('returns')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'return_requested');

  // 4. Low Stock Products
  const { data: lowStockItems } = await supabase
    .from('inventory')
    .select('quantity, low_stock_threshold, product_variants(sku, products(name))')
    .lte('quantity', 3) // A rough filter, we do exact mapping below
    .limit(5);

  const actualLowStock = lowStockItems?.filter(item => item.quantity <= item.low_stock_threshold) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <div className="text-sm text-gray-500 bg-white px-3 py-1 border rounded shadow-sm">
          Access Level: <span className="font-semibold text-gray-900">{role.toUpperCase()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Today's Revenue</h3>
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">₹{todayRevenue.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Monthly Revenue</h3>
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">₹{monthRevenue.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Pending Orders</h3>
            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center text-orange-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{pendingCount}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Return Requests</h3>
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{returnCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" /> Low Stock Alerts
            </h2>
            <Link href="/admin/inventory" className="text-sm text-blue-600 hover:underline">View All</Link>
          </div>
          <div className="divide-y divide-gray-200">
            {actualLowStock.length > 0 ? actualLowStock.map((item, idx) => (
              <div key={idx} className="p-4 flex justify-between items-center">
                <div>
                  {/* @ts-ignore */}
                  <p className="font-medium text-gray-900">{item.product_variants?.products?.name}</p>
                  {/* @ts-ignore */}
                  <p className="text-xs text-gray-500">SKU: {item.product_variants?.sku}</p>
                </div>
                <div className="text-right">
                  <p className="text-red-600 font-bold">{item.quantity} left</p>
                  <p className="text-xs text-gray-500">Threshold: {item.low_stock_threshold}</p>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-gray-500 text-sm">Inventory levels are healthy.</div>
            )}
          </div>
        </div>

        {/* Action Required */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-500" /> Action Required
            </h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center p-4 bg-orange-50 border border-orange-100 rounded-lg">
              <div>
                <p className="font-semibold text-orange-900">Process Orders</p>
                <p className="text-sm text-orange-700">{pendingCount} orders need fulfillment</p>
              </div>
              <Link href="/admin/orders" className="bg-white border border-orange-200 text-orange-700 px-4 py-2 rounded font-medium text-sm hover:bg-orange-100">Go to Orders</Link>
            </div>
            
            <div className="flex justify-between items-center p-4 bg-purple-50 border border-purple-100 rounded-lg">
              <div>
                <p className="font-semibold text-purple-900">Review Returns</p>
                <p className="text-sm text-purple-700">{returnCount} returns await approval</p>
              </div>
              <Link href="/admin/returns" className="bg-white border border-purple-200 text-purple-700 px-4 py-2 rounded font-medium text-sm hover:bg-purple-100">Go to Returns</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
