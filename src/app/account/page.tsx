import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Package, Heart, MapPin } from 'lucide-react';
import { redirect } from 'next/navigation';

export default async function AccountOverview() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch quick stats
  const { count: orderCount } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
  const { count: addressCount } = await supabase.from('addresses').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
  // Assume wishlist exists or count is 0 for now
  const wishlistCount = 0;

  const fullName = user.user_metadata?.full_name || user.email;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 md:p-8 rounded-lg shadow-sm border border-Primary-200">
        <h1 className="text-2xl font-playfair font-semibold text-Primary-950 mb-2">Welcome, {fullName}</h1>
        <p className="text-Primary-600">From here you can manage your recent orders, addresses, and account details.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/account/orders" className="bg-white p-6 rounded-lg shadow-sm border border-Primary-200 hover:border-Secondary-400 transition-colors group">
          <div className="w-12 h-12 bg-Primary-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-Secondary-50 transition-colors">
            <Package className="w-6 h-6 text-Primary-700 group-hover:text-Secondary-600" />
          </div>
          <h3 className="font-medium text-Primary-950 mb-1">Orders</h3>
          <p className="text-sm text-Primary-600">{orderCount} Total Orders</p>
        </Link>
        
        <Link href="/account/addresses" className="bg-white p-6 rounded-lg shadow-sm border border-Primary-200 hover:border-Secondary-400 transition-colors group">
          <div className="w-12 h-12 bg-Primary-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-Secondary-50 transition-colors">
            <MapPin className="w-6 h-6 text-Primary-700 group-hover:text-Secondary-600" />
          </div>
          <h3 className="font-medium text-Primary-950">Addresses</h3>
          <p className="text-sm text-Primary-600">{addressCount} Saved Addresses</p>
        </Link>

        <Link href="/account/wishlist" className="bg-white p-6 rounded-lg shadow-sm border border-Primary-200 hover:border-Secondary-400 transition-colors group">
          <div className="w-12 h-12 bg-Primary-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-Secondary-50 transition-colors">
            <Heart className="w-6 h-6 text-Primary-700 group-hover:text-Secondary-600" />
          </div>
          <h3 className="font-medium text-Primary-950">Wishlist</h3>
          <p className="text-sm text-Primary-600">{wishlistCount} Saved Items</p>
        </Link>
      </div>
    </div>
  );
}
