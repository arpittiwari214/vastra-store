'use client';

import { useState } from 'react';
import { Plus, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface AddressFormProps {
  saveAction?: (formData: FormData) => Promise<void>;
  saveAddress?: (formData: FormData) => Promise<void>;
  existingAddress?: {
    id: string;
    full_name: string;
    phone_number: string;
    address_line1: string;
    address_line2: string | null;
    landmark: string | null;
    city: string;
    state: string;
    pincode: string;
    address_type: string;
  };
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
  'Andaman and Nicobar Islands', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep',
];

export default function AddressForm({ saveAction, saveAddress, existingAddress }: AddressFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isEdit = !!existingAddress;
  const action = saveAction || saveAddress;

  const handleSubmit = async (formData: FormData) => {
    if (action) {
      await action(formData);
    }
    setIsOpen(false);
  };

  // When used as an inline edit button
  if (isEdit) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          type="button"
          className="text-sm font-medium text-Secondary-600 hover:text-Secondary-700 flex items-center gap-1 transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>

        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-Primary-100">
                <h3 className="text-lg font-playfair font-semibold text-Primary-950">Edit Address</h3>
                <button onClick={() => setIsOpen(false)} className="text-Primary-400 hover:text-Primary-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form action={handleSubmit} className="p-6 space-y-4">
                <input type="hidden" name="addressId" value={existingAddress.id} />
                <FormFields address={existingAddress} />
                <div className="flex gap-3 pt-2">
                  <Button type="submit" variant="primary" className="flex-1">Save Changes</Button>
                  <Button type="button" variant="secondary" onClick={() => setIsOpen(false)} className="flex-1">Cancel</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  // When used as an Add New button
  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        type="button"
        className="w-full bg-white rounded-lg shadow-sm border-2 border-dashed border-Primary-300 p-6 text-center hover:border-Secondary-400 hover:bg-Secondary-50/30 transition-colors cursor-pointer group"
      >
        <Plus className="w-8 h-8 text-Primary-400 mx-auto mb-2 group-hover:text-Secondary-500 transition-colors" />
        <span className="text-sm font-medium text-Primary-600 group-hover:text-Secondary-600 transition-colors">Add New Address</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-Primary-100">
              <h3 className="text-lg font-playfair font-semibold text-Primary-950">Add New Address</h3>
              <button onClick={() => setIsOpen(false)} className="text-Primary-400 hover:text-Primary-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form action={handleSubmit} className="p-6 space-y-4">
              <FormFields />
              <div className="flex gap-3 pt-2">
                <Button type="submit" variant="primary" className="flex-1">Save Address</Button>
                <Button type="button" variant="secondary" onClick={() => setIsOpen(false)} className="flex-1">Cancel</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function FormFields({ address }: { address?: AddressFormProps['existingAddress'] }) {
  return (
    <>
      <div>
        <label className="block text-sm font-medium text-Primary-950 mb-1">Address Type</label>
        <select
          name="address_type"
          defaultValue={address?.address_type || 'home'}
          className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
        >
          <option value="home">Home</option>
          <option value="work">Work</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-Primary-950 mb-1">Full Name *</label>
          <input
            name="full_name"
            required
            defaultValue={address?.full_name || ''}
            className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-Primary-950 mb-1">Phone Number *</label>
          <input
            name="phone_number"
            required
            defaultValue={address?.phone_number || ''}
            className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-Primary-950 mb-1">Address Line 1 *</label>
        <input
          name="address_line1"
          required
          defaultValue={address?.address_line1 || ''}
          placeholder="House/Flat No., Building, Street"
          className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-Primary-950 mb-1">Address Line 2</label>
        <input
          name="address_line2"
          defaultValue={address?.address_line2 || ''}
          placeholder="Area, Colony (optional)"
          className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-Primary-950 mb-1">Landmark</label>
        <input
          name="landmark"
          defaultValue={address?.landmark || ''}
          placeholder="Near... (optional)"
          className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-Primary-950 mb-1">City *</label>
          <input
            name="city"
            required
            defaultValue={address?.city || ''}
            className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-Primary-950 mb-1">State *</label>
          <select
            name="state"
            required
            defaultValue={address?.state || ''}
            className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
          >
            <option value="">Select State</option>
            {INDIAN_STATES.map((state) => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-Primary-950 mb-1">PIN Code *</label>
          <input
            name="pincode"
            required
            pattern="\d{6}"
            title="Enter a valid 6-digit PIN code"
            defaultValue={address?.pincode || ''}
            className="w-full border border-Primary-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-Secondary-500"
          />
        </div>
      </div>
    </>
  );
}
