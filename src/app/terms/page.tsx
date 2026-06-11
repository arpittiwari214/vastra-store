import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms & Conditions | Vastra',
  description:
    'Read the Terms & Conditions governing your use of the Vastra website and purchases of our handcrafted sarees.',
};

const sections = [
  {
    title: '1. Account Terms',
    content: [
      'To place an order or access certain features of our website, you may need to create an account. You must provide accurate, current, and complete information during registration and keep your account details up to date.',
      'You are responsible for safeguarding your account credentials. You agree to notify us immediately of any unauthorised access or use of your account. Vastra is not liable for losses arising from unauthorised use of your account where you have failed to maintain the security of your credentials.',
      'You must be at least 18 years of age to create an account and use our services. By creating an account, you represent and warrant that you meet this age requirement.',
      'We reserve the right to suspend or terminate accounts that violate these terms, engage in fraudulent activity, or remain inactive for an extended period, with prior notice where practicable.',
    ],
  },
  {
    title: '2. Products & Pricing',
    content: [
      'All products listed on our website are subject to availability. We make every effort to display product colours, textures, and dimensions accurately; however, due to variations in monitor displays and the handcrafted nature of our products, slight differences between the image and the actual product are possible and do not constitute a defect.',
      'Handwoven sarees are unique creations. Minor variations in colour, pattern, or texture are inherent characteristics of handloom products and add to their individuality and charm. Such variations are not grounds for a return or exchange.',
      'Prices are listed in Indian Rupees (₹) and include applicable GST unless otherwise stated. We reserve the right to modify prices at any time without prior notice. Price changes will not affect orders that have already been confirmed.',
      'In the unlikely event of a pricing error, we will notify you and offer the option to proceed at the correct price or cancel the order for a full refund.',
    ],
  },
  {
    title: '3. Orders & Payment',
    content: [
      'By placing an order, you are making an offer to purchase the selected products. All orders are subject to acceptance and availability confirmation by Vastra. We may decline or cancel orders at our discretion, including in cases of suspected fraud, pricing errors, or stock unavailability.',
      'We accept payments through Razorpay, which supports major credit and debit cards, UPI, net banking, and select digital wallets. All payments are securely processed through PCI DSS-compliant payment infrastructure.',
      'Full payment is required at the time of order placement. Orders are processed only upon successful payment confirmation. If payment fails or is declined, the order will not be processed.',
      'You will receive an email confirmation once your order has been accepted and your payment has been processed successfully.',
    ],
  },
  {
    title: '4. Shipping & Delivery',
    content: [
      'We ship across India and to select international destinations. Estimated delivery timelines are provided at checkout and in your order confirmation email. These are estimates and not guaranteed delivery dates.',
      'Risk of loss and title to products pass to you upon delivery to the shipping carrier. We are not responsible for delays caused by shipping carriers, customs clearance, weather conditions, or other events beyond our control.',
      'For detailed information about shipping zones, timelines, and charges, please refer to our Shipping Policy page.',
    ],
  },
  {
    title: '5. Returns & Exchanges',
    content: [
      'We offer a 7-day return window from the date of delivery for eligible products. Items must be unused, unwashed, with all original tags attached and in their original packaging.',
      'Certain items are not eligible for returns, including customised or personalised sarees, items purchased during final sale promotions, and undergarments or intimates.',
      'Refunds for eligible returns are processed within 5–7 business days of receiving the returned item at our facility. Refunds are issued to the original payment method.',
      'For complete details on our return and exchange process, please refer to our Return & Exchange Policy page.',
    ],
  },
  {
    title: '6. Intellectual Property',
    content: [
      'All content on the Vastra website — including text, images, photographs, graphics, logos, icons, designs, product descriptions, and software — is the exclusive property of Vastra or its licensors and is protected by Indian and international copyright, trademark, and other intellectual property laws.',
      'You may not reproduce, distribute, modify, create derivative works of, publicly display, or otherwise use any content from our website without our prior written consent. This includes scraping, data mining, or using automated tools to extract content.',
      'The "VASTRA" name, logo, and brand identity are registered trademarks. Unauthorised use of our trademarks is strictly prohibited and may result in legal action.',
    ],
  },
  {
    title: '7. Limitation of Liability',
    content: [
      'To the maximum extent permitted by applicable law, Vastra and its directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, revenue, data, or business opportunities, arising from your use of our website or purchase of our products.',
      'Our total liability for any claim arising from or related to these terms or our services shall not exceed the amount paid by you for the specific product or service giving rise to the claim.',
      'Nothing in these terms excludes or limits our liability for death or personal injury caused by negligence, fraud, or any other liability that cannot be excluded or limited under applicable law.',
    ],
  },
  {
    title: '8. Governing Law & Dispute Resolution',
    content: [
      'These Terms and Conditions are governed by and construed in accordance with the laws of India, without regard to conflict-of-law principles.',
      'Any disputes arising from or relating to these terms, our website, or our products shall first be attempted to be resolved through good-faith negotiation. If the dispute cannot be resolved amicably within 30 days, it shall be referred to arbitration in accordance with the Arbitration and Conciliation Act, 1996, with the seat of arbitration in Varanasi, Uttar Pradesh.',
      'The courts of Varanasi, Uttar Pradesh, India shall have exclusive jurisdiction over any matters not subject to arbitration.',
    ],
  },
  {
    title: '9. Changes to These Terms',
    content: [
      'We reserve the right to update or modify these Terms and Conditions at any time. Changes will be effective immediately upon posting on this page with an updated "Last updated" date. Your continued use of our website after such changes constitutes acceptance of the revised terms.',
      'We encourage you to review these terms periodically to stay informed of any updates.',
    ],
  },
  {
    title: '10. Contact Us',
    content: [
      'If you have any questions about these Terms and Conditions, please contact us:',
      'Email: legal@vastra.in\nPhone: +91 98765 43210\nAddress: 123 Silk Lane, Varanasi, Uttar Pradesh 221001, India',
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-primary-950 text-white py-20 md:py-28 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-white mb-6 tracking-tight">
            Terms &amp; Conditions
          </h1>
          <div className="w-16 h-px bg-secondary-500 mx-auto mb-6" />
          <p className="text-neutral-400 text-sm font-sans">
            Last updated: June 2026
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
      </section>

      {/* Content */}
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Introduction */}
          <div className="mb-12 pb-10 border-b border-neutral-200">
            <p className="text-neutral-600 leading-relaxed font-sans">
              Welcome to Vastra. By accessing or using our website at vastra.in
              and purchasing our products, you agree to be bound by the following
              Terms and Conditions. Please read them carefully before using our
              services. If you do not agree with any part of these terms, please
              do not use our website.
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-12">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-xl md:text-2xl font-serif text-primary-950 mb-5">
                  {section.title}
                </h2>
                <div className="space-y-4">
                  {section.content.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-neutral-600 leading-relaxed font-sans text-[15px] whitespace-pre-line"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cross-links */}
          <div className="mt-16 pt-10 border-t border-neutral-200">
            <h3 className="text-lg font-serif text-primary-950 mb-4">
              Related Policies
            </h3>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/privacy-policy"
                className="text-sm font-sans text-secondary-600 hover:text-secondary-700 underline underline-offset-4 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/shipping-policy"
                className="text-sm font-sans text-secondary-600 hover:text-secondary-700 underline underline-offset-4 transition-colors"
              >
                Shipping Policy
              </Link>
              <Link
                href="/return-policy"
                className="text-sm font-sans text-secondary-600 hover:text-secondary-700 underline underline-offset-4 transition-colors"
              >
                Return &amp; Exchange Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
