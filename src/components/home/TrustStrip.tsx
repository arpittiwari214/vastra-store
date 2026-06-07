import React from 'react';
import { ShieldCheck, Truck, RefreshCw, Globe } from 'lucide-react';

const features = [
  {
    icon: <ShieldCheck className="h-6 w-6 text-secondary-600" />,
    title: 'Authentic Handcrafted',
    description: '100% Genuine Weaves',
  },
  {
    icon: <Truck className="h-6 w-6 text-secondary-600" />,
    title: 'Free Shipping',
    description: 'On orders over ₹999',
  },
  {
    icon: <RefreshCw className="h-6 w-6 text-secondary-600" />,
    title: 'Easy 7-Day Returns',
    description: 'No questions asked',
  },
  {
    icon: <Globe className="h-6 w-6 text-secondary-600" />,
    title: 'Global Shipping',
    description: 'To 50+ countries',
  },
];

export function TrustStrip() {
  return (
    <div className="bg-neutral-100 border-b border-neutral-200 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className="mb-3">{feature.icon}</div>
              <h3 className="text-sm font-semibold text-primary-950 uppercase tracking-wider">{feature.title}</h3>
              <p className="mt-1 text-xs text-neutral-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
