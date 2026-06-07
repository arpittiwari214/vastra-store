import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default async function AddressesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: addresses } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', user.id)
    .order('is_default', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-playfair font-semibold text-Primary-950">Saved Addresses</h1>
        <Button variant="primary" className="flex items-center gap-2 px-4 py-2 text-sm">
          <Plus className="w-4 h-4" /> Add New
        </Button>
      </div>

      {(!addresses || addresses.length === 0) ? (
        <div className="bg-white p-12 rounded-lg shadow-sm border border-Primary-200 text-center">
          <MapPin className="w-12 h-12 text-Primary-300 mx-auto mb-4" />
          <h2 className="text-lg font-medium text-Primary-950 mb-2">No saved addresses</h2>
          <p className="text-Primary-600">Add an address to breeze through checkout next time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((address) => (
            <div key={address.id} className="bg-white rounded-lg shadow-sm border border-Primary-200 p-6 relative">
              {address.is_default && (
                <span className="absolute top-4 right-4 text-xs font-semibold uppercase tracking-wider text-Secondary-700 bg-Secondary-50 px-2 py-1 rounded border border-Secondary-200">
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
                <button className="text-sm font-medium text-Secondary-600 hover:text-Secondary-700">Edit</button>
                <button className="text-sm font-medium text-red-600 hover:text-red-700">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
