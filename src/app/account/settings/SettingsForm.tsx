'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface SettingsFormProps {
  profile: {
    full_name?: string | null;
    phone_number?: string | null;
  } | null;
  updateProfile: (formData: FormData) => Promise<void>;
}

export default function SettingsForm({ profile, updateProfile }: SettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (formData: FormData) => {
    setStatus('idle');
    setErrorMessage('');

    startTransition(async () => {
      try {
        await updateProfile(formData);
        setStatus('success');
        setTimeout(() => setStatus('idle'), 3000);
      } catch (err: any) {
        setStatus('error');
        setErrorMessage(err?.message || 'Failed to save changes. Please try again.');
      }
    });
  };

  return (
    <form action={handleSubmit} className="space-y-4">
      {status === 'success' && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          Your profile has been updated successfully.
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {errorMessage}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-Primary-950 mb-1">Full Name</label>
        <input 
          type="text"
          name="full_name"
          defaultValue={profile?.full_name || ''}
          className="w-full border border-Primary-300 rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-Secondary-500"
          placeholder="Your full name"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-Primary-950 mb-1">Phone Number</label>
        <input 
          type="tel"
          name="phone_number"
          defaultValue={profile?.phone_number || ''}
          className="w-full border border-Primary-300 rounded px-4 py-2 focus:outline-none focus:ring-1 focus:ring-Secondary-500"
          placeholder="+91 XXXXX XXXXX"
        />
      </div>
      <Button type="submit" variant="primary" disabled={isPending}>
        {isPending ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  );
}
