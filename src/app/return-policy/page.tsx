import type { Metadata } from 'next';
import Link from 'next/link';
import {
  RotateCcw,
  CheckCircle,
  XCircle,
  ArrowRight,
  Clock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Return & Exchange Policy | Vastra',
  description:
    'Learn about Vastra\'s 7-day return window, eligible items, step-by-step return process, refund timeline, and exchange policy.',
};

const returnSteps = [
  {
    step: 1,
    title: 'Initiate Your Return',
    description:
      'Log into your account, go to "My Orders," select the order, and click "Request Return." Alternatively, email us at returns@vastra.in with your order number.',
  },
  {
    step: 2,
    title: 'Receive Return Approval',
    description:
      'Our team will review your request and send you a return approval email with a prepaid shipping label and return instructions within 24 hours.',
  },
  {
    step: 3,
    title: 'Pack & Ship',
    description:
      'Pack the item securely in its original packaging with all tags attached. Affix the prepaid shipping label and drop off the package at the nearest courier pickup point or schedule a pickup.',
  },
  {
    step: 4,
    title: 'Quality Inspection',
    description:
      'Once we receive your return, our team will inspect the item within 48 hours to ensure it meets our return eligibility criteria.',
  },
  {
    step: 5,
    title: 'Refund Processed',
    description:
      'Upon approval, your refund will be processed to the original payment method within 5–7 business days. You will receive a confirmation email once the refund has been initiated.',
  },
];

const eligibleItems = [
  'Sarees in their original, unused condition',
  'Items with all original tags, labels, and packaging intact',
  'Products returned within 7 days of delivery',
  'Items that are not damaged by the customer',
  'Accessories (blouse pieces, dupattas) purchased separately',
];

const ineligibleItems = [
  'Customised or made-to-order sarees',
  'Altered, washed, or worn products',
  'Items without original tags or packaging',
  'Products returned after the 7-day return window',
  'Items purchased during final sale or clearance promotions',
  'Gift cards and vouchers',
  'Undergarments and intimates',
];

export default function ReturnPolicyPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-primary-950 text-white py-20 md:py-28 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-white mb-6 tracking-tight">
            Return &amp; Exchange Policy
          </h1>
          <div className="w-16 h-px bg-secondary-500 mx-auto mb-6" />
          <p className="text-neutral-300 text-lg font-sans max-w-2xl mx-auto">
            Your satisfaction matters to us. If something isn&apos;t right,
            we&apos;re here to make it right.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
      </section>

      {/* Key Highlights */}
      <section className="py-12 bg-white border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-primary-950 flex items-center justify-center mb-3">
                <RotateCcw className="w-5 h-5 text-secondary-400" />
              </div>
              <h3 className="font-serif text-primary-950 text-lg mb-1">
                7-Day Returns
              </h3>
              <p className="text-neutral-500 text-sm font-sans">
                From the date of delivery
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-primary-950 flex items-center justify-center mb-3">
                <Clock className="w-5 h-5 text-secondary-400" />
              </div>
              <h3 className="font-serif text-primary-950 text-lg mb-1">
                5–7 Day Refunds
              </h3>
              <p className="text-neutral-500 text-sm font-sans">
                To your original payment method
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-primary-950 flex items-center justify-center mb-3">
                <RefreshCw className="w-5 h-5 text-secondary-400" />
              </div>
              <h3 className="font-serif text-primary-950 text-lg mb-1">
                Easy Exchanges
              </h3>
              <p className="text-neutral-500 text-sm font-sans">
                Swap for a different colour or style
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Eligibility */}
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            Return Eligibility
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-10" />

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {/* Eligible */}
            <div className="bg-white border border-neutral-200 rounded-sm p-8">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle className="w-5 h-5 text-success-500" />
                <h3 className="text-lg font-serif text-primary-950">
                  Eligible for Return
                </h3>
              </div>
              <ul className="space-y-3">
                {eligibleItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm font-sans text-neutral-600"
                  >
                    <CheckCircle className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Ineligible */}
            <div className="bg-white border border-neutral-200 rounded-sm p-8">
              <div className="flex items-center gap-3 mb-6">
                <XCircle className="w-5 h-5 text-error-500" />
                <h3 className="text-lg font-serif text-primary-950">
                  Not Eligible for Return
                </h3>
              </div>
              <ul className="space-y-3">
                {ineligibleItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm font-sans text-neutral-600"
                  >
                    <XCircle className="w-4 h-4 text-error-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Step-by-Step Return Process */}
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            How to Return an Item
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-10" />

          <div className="space-y-0 mb-16">
            {returnSteps.map((step, idx) => (
              <div key={step.step} className="relative flex gap-6">
                {/* Timeline line */}
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-primary-950 flex items-center justify-center flex-shrink-0 z-10">
                    <span className="text-secondary-400 text-sm font-serif font-medium">
                      {step.step}
                    </span>
                  </div>
                  {idx < returnSteps.length - 1 && (
                    <div className="w-px h-full bg-neutral-300 flex-grow" />
                  )}
                </div>
                {/* Content */}
                <div className="pb-10">
                  <h3 className="text-lg font-serif text-primary-950 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-neutral-600 font-sans text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Refund Information */}
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            Refund Details
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-8" />

          <div className="bg-white border border-neutral-200 rounded-sm overflow-hidden mb-16">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="bg-primary-950 text-white">
                  <th className="text-left px-6 py-4 font-medium tracking-wide text-xs uppercase">
                    Payment Method
                  </th>
                  <th className="text-left px-6 py-4 font-medium tracking-wide text-xs uppercase">
                    Refund Timeline
                  </th>
                  <th className="text-left px-6 py-4 font-medium tracking-wide text-xs uppercase hidden sm:table-cell">
                    Refund Mode
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                <tr className="bg-white">
                  <td className="px-6 py-4 text-neutral-700">
                    Credit / Debit Card
                  </td>
                  <td className="px-6 py-4 text-neutral-700">
                    5–7 business days
                  </td>
                  <td className="px-6 py-4 text-neutral-500 hidden sm:table-cell">
                    Original card
                  </td>
                </tr>
                <tr className="bg-neutral-50">
                  <td className="px-6 py-4 text-neutral-700">UPI</td>
                  <td className="px-6 py-4 text-neutral-700">
                    3–5 business days
                  </td>
                  <td className="px-6 py-4 text-neutral-500 hidden sm:table-cell">
                    Original UPI ID
                  </td>
                </tr>
                <tr className="bg-white">
                  <td className="px-6 py-4 text-neutral-700">Net Banking</td>
                  <td className="px-6 py-4 text-neutral-700">
                    5–7 business days
                  </td>
                  <td className="px-6 py-4 text-neutral-500 hidden sm:table-cell">
                    Original bank account
                  </td>
                </tr>
                <tr className="bg-neutral-50">
                  <td className="px-6 py-4 text-neutral-700">
                    Digital Wallets
                  </td>
                  <td className="px-6 py-4 text-neutral-700">
                    2–3 business days
                  </td>
                  <td className="px-6 py-4 text-neutral-500 hidden sm:table-cell">
                    Original wallet
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Exchange Policy */}
          <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-4">
            <RefreshCw className="w-5 h-5 inline-block mr-2 text-secondary-500 -mt-1" />
            Exchange Policy
          </h2>
          <div className="w-12 h-px bg-secondary-500 mb-8" />

          <div className="space-y-4 text-neutral-600 font-sans text-[15px] leading-relaxed mb-10">
            <p>
              We offer free exchanges for a different colour or design within
              the same price range, subject to availability. If you&apos;d like
              to exchange for a higher-priced item, the price difference will
              need to be paid at the time of exchange.
            </p>
            <p>
              To request an exchange, follow the same process as a return —
              simply select &ldquo;Exchange&rdquo; instead of &ldquo;Return&rdquo;
              when initiating your request. Our team will help you find the
              perfect replacement.
            </p>
            <p>
              Exchange requests must be made within the 7-day return window from
              the date of delivery. The exchanged item will be shipped within
              2–3 business days of receiving the original item back.
            </p>
          </div>

          {/* Damaged / Defective Items */}
          <div className="bg-primary-50 border border-primary-200 rounded-sm p-8 mb-16">
            <div className="flex items-start gap-4">
              <ShieldCheck className="w-6 h-6 text-primary-700 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-serif text-primary-950 mb-2">
                  Received a Damaged or Defective Item?
                </h3>
                <p className="text-neutral-600 font-sans text-sm leading-relaxed mb-3">
                  If your order arrives damaged, defective, or is different from
                  what you ordered, please contact us within 48 hours of
                  delivery with photographs of the issue. We will arrange a free
                  return pickup and send a replacement or process a full refund
                  at no cost to you.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1 text-sm font-sans text-secondary-600 hover:text-secondary-700 font-medium transition-colors"
                >
                  Report an Issue
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="pt-10 border-t border-neutral-200 text-center">
            <p className="text-neutral-500 font-sans text-sm mb-4">
              Need help with a return or exchange?
            </p>
            <Link
              href="/contact"
              className="inline-block bg-primary-950 text-white px-8 py-3 text-sm tracking-[0.2em] uppercase font-sans font-medium hover:bg-secondary-600 transition-colors duration-300 rounded-sm"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
