import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/Button';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-playfair font-semibold text-Primary-950">Account Settings</h1>

      <div className="bg-white rounded-lg shadow-sm border border-Primary-200 p-6 md:p-8 space-y-8">
        
        <section>
          <h2 className="text-lg font-medium text-Primary-950 mb-4 pb-2 border-b border-Primary-100">Personal Information</h2>
          <form className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-Primary-950 mb-1">First Name</label>
                <input 
                  type="text" 
                  defaultValue={profile?.first_name || ''}
                  className="w-full border border-Primary-300 rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-Secondary-500" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-Primary-950 mb-1">Last Name</label>
                <input 
                  type="text" 
                  defaultValue={profile?.last_name || ''}
                  className="w-full border border-Primary-300 rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-Secondary-500" 
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-Primary-950 mb-1">Phone Number</label>
              <input 
                type="tel" 
                defaultValue={profile?.phone_number || ''}
                className="w-full border border-Primary-300 rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-Secondary-500" 
              />
            </div>
            <Button type="button" variant="primary">Save Changes</Button>
          </form>
        </section>

        <section>
          <h2 className="text-lg font-medium text-Primary-950 mb-4 pb-2 border-b border-Primary-100">Login Details</h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-Primary-950">Email Address</p>
              <p className="text-Primary-600">{user.email}</p>
            </div>
            <div>
              <Button type="button" variant="secondary" className="text-sm py-2">Change Password</Button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
