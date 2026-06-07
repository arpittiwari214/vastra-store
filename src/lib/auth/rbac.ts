import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export type Role = 'customer' | 'staff' | 'admin';

export async function requireRole(allowedRoles: Role[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  const userRole = (profile?.role || 'customer') as Role;

  if (!allowedRoles.includes(userRole)) {
    // Or throw error if it's an API route. 
    // Since this is generic, we can throw an error, but usually for server components redirect is better.
    // For server actions, throwing an error is correct.
    throw new Error('Unauthorized Access: Insufficient Role Permissions');
  }

  return { user, role: userRole, supabase };
}

export async function getAdminServerClient() {
  return await requireRole(['staff', 'admin']);
}

export async function getSuperAdminServerClient() {
  return await requireRole(['admin']);
}

export async function logAdminAction(adminId: string, action: string, resource: string, details: any = {}) {
  const supabase = await createClient(); // Service role could be used here if needed, but admin is fine
  await supabase.from('admin_audit_logs').insert({
    admin_id: adminId,
    action,
    resource,
    details
  });
}
