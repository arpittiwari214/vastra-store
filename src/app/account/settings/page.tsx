import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import SettingsForm from './SettingsForm';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  async function updateProfile(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const full_name = formData.get('full_name') as string;
    const phone_number = formData.get('phone_number') as string;

    const { error } = await supabase
      .from('users')
      .update({
        full_name,
        phone_number,
      })
      .eq('id', user.id);

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath('/account/settings');
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-playfair font-semibold text-Primary-950">Account Settings</h1>

      <div className="bg-white rounded-lg shadow-sm border border-Primary-200 p-6 md:p-8 space-y-8">
        
        <section>
          <h2 className="text-lg font-medium text-Primary-950 mb-4 pb-2 border-b border-Primary-100">Personal Information</h2>
          <SettingsForm
            profile={profile}
            updateProfile={updateProfile}
          />
        </section>

        <section>
          <h2 className="text-lg font-medium text-Primary-950 mb-4 pb-2 border-b border-Primary-100">Login Details</h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-Primary-950">Email Address</p>
              <p className="text-Primary-600">{user.email}</p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
