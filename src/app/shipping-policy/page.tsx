import type { Metadata } from 'next';
import Link from 'next/link';
import { Truck, Package, Globe, MapPin, Clock, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Shipping Policy | Vastra',
  description:
    'Learn about Vastra\'s shipping options, delivery timelines, free shipping threshold, and international shipping details.',
};

const shippingZones = [
  {
    zone: 'Metro Cities',
    areas: 'Delhi NCR, Mumbai, Bangalore, Chennai, Hyderabad, Kolkata, Pune',
    standard: '4–6 business days',
    express: '1–2 business days',
  },
  {
    zone: 'Tier 1 Cities',
    areas: 'Jaipur, Lucknow, Ahmedabad, Chandigarh, Kochi, Indore & others',
    standard: '5–7 business days',
    express: '2–3 business days',
  },
  {
    zone: 'Tier 2 & 3 Cities',
    areas: 'Other cities and towns across India',
    standard: '7–10 business days',
    express: '3–5 business days',
  },
  {
    zone: 'Remote & North-East',
    areas: 'J&K, North-East states, Andaman & Nicobar, Lakshadweep',
    standard: '10–14 business days',
    express: '5–7 business days',
  },
];

const highlights = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'On all orders above ₹2,999',
  },
  {
    icon: Package,
    title: 'Luxury Packaging',
    description: 'Premium gift-worthy packaging on every order',
  },
  {
    icon: ShieldCheck,
    title: 'Insured Delivery',
    description: 'Every shipment is fully insured against damage or loss',
  },
  {
    icon: Clock,
    title: 'Real-Time Tracking',
    description: 'Track your order at every step via email and SMS',
  },
];

export default function ShippingPolicyPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-primary-950 text-white py-20 md:py-28 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-white mb-6 tracking-tight">
            Shipping Policy
          </h1>
          <div className="w-16 h-px bg-secondary-500 mx-auto mb-6" />
          <p className="text-neutral-300 text-lg font-sans max-w-2xl mx-auto">
            We ensure your handcrafted sarees reach you safely, beautifully
            packaged, and on time.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
      </section>

      {/* Highlights Strip */}
      <section className="py-12 bg-white border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-950 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-secondary-400" />
                  </div>
                  <div>
                    <h3 className="font-serif text-primary-950 text-sm font-medium mb-1">
                      {item.title}
                    </h3>
                    <p className="text-neutral-500 text-xs font-sans leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shipping Options */}
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            Shipping Options
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-8" />

          <div className="grid md:grid-cols-2 gap-6 mb-16">
            {/* Standard Shipping */}
            <div className="bg-white border border-neutral-200 rounded-sm p-8 hover:border-secondary-400 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <Package className="w-5 h-5 text-secondary-500" />
                <h3 className="text-lg font-serif text-primary-950">
                  Standard Shipping
                </h3>
              </div>
              <div className="space-y-3 text-sm font-sans text-neutral-600">
                <div className="flex justify-between py-2 border-b border-neutral-100">
                  <span>Delivery Time</span>
                  <span className="text-primary-950 font-medium">5–7 business days</span>
                </div>
                <div className="flex justify-between py-2 border-b border-neutral-100">
                  <span>Shipping Charge</span>
                  <span className="text-primary-950 font-medium">₹99</span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Free Above</span>
                  <span className="text-secondary-600 font-medium">₹2,999</span>
                </div>
              </div>
            </div>

            {/* Express Shipping */}
            <div className="bg-white border border-secondary-400 rounded-sm p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-secondary-500 text-white text-[10px] tracking-[0.15em] uppercase font-sans font-medium px-3 py-1">
                Fastest
              </div>
              <div className="flex items-center gap-3 mb-4">
                <Truck className="w-5 h-5 text-secondary-500" />
                <h3 className="text-lg font-serif text-primary-950">
                  Express Shipping
                </h3>
              </div>
              <div className="space-y-3 text-sm font-sans text-neutral-600">
                <div className="flex justify-between py-2 border-b border-neutral-100">
                  <span>Delivery Time</span>
                  <span className="text-primary-950 font-medium">2–3 business days</span>
                </div>
                <div className="flex justify-between py-2 border-b border-neutral-100">
                  <span>Shipping Charge</span>
                  <span className="text-primary-950 font-medium">₹199</span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Availability</span>
                  <span className="text-primary-950 font-medium">Metro & Tier 1 cities</span>
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Zones Table */}
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            Delivery Timelines by Zone
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-8" />

          <div className="bg-white border border-neutral-200 rounded-sm overflow-hidden mb-16">
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="bg-primary-950 text-white">
                    <th className="text-left px-6 py-4 font-medium tracking-wide text-xs uppercase">
                      Zone
                    </th>
                    <th className="text-left px-6 py-4 font-medium tracking-wide text-xs uppercase hidden md:table-cell">
                      Coverage
                    </th>
                    <th className="text-left px-6 py-4 font-medium tracking-wide text-xs uppercase">
                      Standard
                    </th>
                    <th className="text-left px-6 py-4 font-medium tracking-wide text-xs uppercase">
                      Express
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {shippingZones.map((zone, idx) => (
                    <tr
                      key={zone.zone}
                      className={
                        idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50'
                      }
                    >
                      <td className="px-6 py-4 text-primary-950 font-medium">
                        {zone.zone}
                      </td>
                      <td className="px-6 py-4 text-neutral-500 hidden md:table-cell">
                        {zone.areas}
                      </td>
                      <td className="px-6 py-4 text-neutral-700">
                        {zone.standard}
                      </td>
                      <td className="px-6 py-4 text-neutral-700">
                        {zone.express}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tracking Information */}
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            Order Tracking
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-8" />
          <div className="space-y-4 text-neutral-600 font-sans text-[15px] leading-relaxed mb-16">
            <p>
              Once your order is dispatched, you will receive a confirmation
              email and SMS with your tracking number and a link to track your
              shipment in real time. You can also track your order from your
              account dashboard under &ldquo;My Orders.&rdquo;
            </p>
            <p>
              Our shipping partners include BlueDart, Delhivery, and India Post
              for domestic shipments. You will be able to track your package
              directly on the carrier&apos;s website or through the tracking link
              we provide.
            </p>
            <p>
              If your order has not been updated for more than 48 hours, please
              contact our support team and we will investigate with our logistics
              partner immediately.
            </p>
          </div>

          {/* International Shipping */}
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            <Globe className="w-6 h-6 inline-block mr-2 text-secondary-500 -mt-1" />
            International Shipping
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-8" />
          <div className="bg-white border border-neutral-200 rounded-sm p-8 space-y-4 text-neutral-600 font-sans text-[15px] leading-relaxed">
            <p>
              We ship internationally to the United States, United Kingdom,
              Canada, Australia, Singapore, UAE, and select European countries.
              International orders are shipped via DHL Express or FedEx
              International.
            </p>
            <div className="grid sm:grid-cols-2 gap-6 pt-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-secondary-500 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-primary-950 text-sm mb-1">
                    Delivery Timeline
                  </p>
                  <p className="text-neutral-500 text-sm">
                    7–14 business days depending on destination and customs
                    clearance
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package className="w-4 h-4 text-secondary-500 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-primary-950 text-sm mb-1">
                    Shipping Charges
                  </p>
                  <p className="text-neutral-500 text-sm">
                    Calculated at checkout based on destination and weight
                  </p>
                </div>
              </div>
            </div>
            <p className="text-neutral-500 text-sm pt-2">
              <strong className="text-primary-950">Please note:</strong>{' '}
              International orders may be subject to customs duties and import
              taxes levied by the destination country. These charges are the
              buyer&apos;s responsibility and are not included in the product
              price or shipping cost.
            </p>
          </div>

          {/* Contact */}
          <div className="mt-16 pt-10 border-t border-neutral-200 text-center">
            <p className="text-neutral-500 font-sans text-sm mb-4">
              Have questions about shipping? We&apos;re here to help.
            </p>
            <Link
              href="/contact"
              className="inline-block bg-primary-950 text-white px-8 py-3 text-sm tracking-[0.2em] uppercase font-sans font-medium hover:bg-secondary-600 transition-colors duration-300 rounded-sm"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
