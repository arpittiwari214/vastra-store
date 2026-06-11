import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { MapPin, Plus, Star, Trash2, Pencil } from 'lucide-react';
import AddressForm from './AddressForm';

export default async function AddressesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: addresses } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', user.id)
    .order('is_default', { ascending: false });

  async function deleteAddress(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const addressId = formData.get('addressId') as string;

    await supabase
      .from('addresses')
      .delete()
      .eq('id', addressId)
      .eq('user_id', user.id);

    revalidatePath('/account/addresses');
  }

  async function setDefaultAddress(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const addressId = formData.get('addressId') as string;

    // Remove default from all addresses for this user
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user.id);

    // Set the selected address as default
    await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', addressId)
      .eq('user_id', user.id);

    revalidatePath('/account/addresses');
  }

  async function saveAddress(formData: FormData) {
    'use server';
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const addressId = formData.get('addressId') as string;
    const addressData = {
      full_name: formData.get('full_name') as string,
      phone_number: formData.get('phone_number') as string,
      address_line1: formData.get('address_line1') as string,
      address_line2: formData.get('address_line2') as string || null,
      landmark: formData.get('landmark') as string || null,
      city: formData.get('city') as string,
      state: formData.get('state') as string,
      pincode: formData.get('pincode') as string,
      address_type: formData.get('address_type') as string || 'home',
    };

    if (addressId) {
      // Update existing address
      await supabase
        .from('addresses')
        .update(addressData)
        .eq('id', addressId)
        .eq('user_id', user.id);
    } else {
      // Check if this is the first address (make it default)
      const { count } = await supabase
        .from('addresses')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      await supabase
        .from('addresses')
        .insert({
          ...addressData,
          user_id: user.id,
          is_default: count === 0,
        });
    }

    revalidatePath('/account/addresses');
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-playfair font-semibold text-Primary-950">Saved Addresses</h1>
      </div>

      {/* Add New Address Form */}
      <AddressForm saveAddress={saveAddress} />

      {(!addresses || addresses.length === 0) ? (
        <div className="bg-white p-12 rounded-lg shadow-sm border border-Primary-200 text-center">
          <MapPin className="w-12 h-12 text-Primary-300 mx-auto mb-4" />
          <h2 className="text-lg font-medium text-Primary-950 mb-2">No saved addresses</h2>
          <p className="text-Primary-600">Add an address above to breeze through checkout next time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((address) => (
            <div key={address.id} className="bg-white rounded-lg shadow-sm border border-Primary-200 p-6 relative">
              {address.is_default && (
                <span className="absolute top-4 right-4 text-xs font-semibold uppercase tracking-wider text-Secondary-700 bg-Secondary-50 px-2 py-1 rounded border border-Secondary-200 flex items-center gap-1">
                  <Star className="w-3 h-3" fill="currentColor" />
                  Default
                </span>
              )}
              <div className="mb-4">
                <span className="inline-block bg-Primary-100 text-Primary-700 text-xs px-2 py-1 rounded font-medium mb-2 uppercase tracking-wide">
                  {address.address_type}
                </span>
                <h3 className="font-semibold text-Primary-950">{address.full_name}</h3>
                <p className="text-Primary-600 text-sm mt-1">{address.phone_number}</p>
              </div>
              <div className="text-sm text-Primary-700 space-y-1">
                <p>{address.address_line1}</p>
                {address.address_line2 && <p>{address.address_line2}</p>}
                {address.landmark && <p>Landmark: {address.landmark}</p>}
                <p>{address.city}, {address.state}</p>
                <p>PIN: {address.pincode}</p>
              </div>
              <div className="mt-6 flex gap-4 border-t border-Primary-100 pt-4">
                {!address.is_default && (
                  <form action={setDefaultAddress}>
                    <input type="hidden" name="addressId" value={address.id} />
                    <button
                      type="submit"
                      className="text-sm font-medium text-Secondary-600 hover:text-Secondary-700 flex items-center gap-1 transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" />
                      Set Default
                    </button>
                  </form>
                )}
                <AddressForm saveAction={saveAddress} existingAddress={address} />
                <form action={deleteAddress}>
                  <input type="hidden" name="addressId" value={address.id} />
                  <button
                    type="submit"
                    className="text-sm font-medium text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
