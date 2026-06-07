'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Package, Tags, ArrowLeftRight, FileText, Ticket, LogOut, Settings, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<'staff' | 'admin' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const { data } = await supabase.from('users').select('role').eq('id', user.id).single();
      if (data?.role === 'customer' || !data) {
        router.push('/account');
        return;
      }
      setRole(data.role);
      setLoading(false);
    };
    init();
  }, [router]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, roles: ['staff', 'admin'] },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingCart, roles: ['staff', 'admin'] },
    { name: 'Products', href: '/admin/products', icon: Package, roles: ['staff', 'admin'] },
    { name: 'Inventory', href: '/admin/inventory', icon: Tags, roles: ['staff', 'admin'] },
    { name: 'Returns', href: '/admin/returns', icon: ArrowLeftRight, roles: ['staff', 'admin'] },
    { name: 'Blog', href: '/admin/blog', icon: FileText, roles: ['staff', 'admin'] },
    { name: 'Coupons', href: '/admin/coupons', icon: Ticket, roles: ['admin'] },
    { name: 'Users', href: '/admin/users', icon: Users, roles: ['admin'] },
    { name: 'Settings', href: '/admin/settings', icon: Settings, roles: ['admin'] },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Admin...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex text-gray-900">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-gray-900 text-gray-100 flex-shrink-0 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-800">
          <Link href="/admin" className="font-playfair text-xl tracking-wider font-bold text-white">
            VASTRA ADMIN
          </Link>
        </div>
        <div className="px-6 py-4 border-b border-gray-800">
          <div className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">Logged in as</div>
          <div className="font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            {role?.toUpperCase()}
          </div>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.filter(item => role && item.roles.includes(role)).map(item => {
            const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive ? 'bg-gray-800 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Admin Header Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 shadow-sm">
          <div className="flex-1">
             {/* Search or breadcrumbs could go here */}
          </div>
          <div className="flex items-center gap-4">
             <Link href="/" target="_blank" className="text-sm text-blue-600 hover:underline">View Storefront ↗</Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
