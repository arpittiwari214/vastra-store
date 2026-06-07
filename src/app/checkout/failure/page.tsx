import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

export default async function FailurePage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const params = await searchParams;
  const reason = params.reason || "Payment could not be verified.";

  return (
    <div className="bg-Primary-50 min-h-screen py-12 px-4 flex justify-center items-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-red-200 p-8 text-center">
        
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>
        </div>

        <h1 className="text-2xl font-playfair font-semibold text-Primary-950 mb-2">Payment Failed</h1>
        <p className="text-Primary-600 mb-6">
          {reason} No charges were captured. Please try again.
        </p>

        <div className="flex flex-col gap-3">
          <Link href="/checkout">
            <Button variant="primary" className="w-full py-3 flex items-center justify-center gap-2">
              <RefreshCcw className="w-4 h-4" /> Retry Payment
            </Button>
          </Link>
          <Link href="/cart">
            <Button variant="secondary" className="w-full py-3">Return to Cart</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
