import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Vastra',
  description:
    'Learn how Vastra collects, uses, and protects your personal information. Your privacy is important to us.',
};

const sections = [
  {
    title: '1. Information We Collect',
    content: [
      'We collect information you provide directly when you create an account, place an order, subscribe to our newsletter, or contact us. This includes your name, email address, phone number, shipping and billing addresses, and payment information.',
      'We automatically collect certain technical information when you visit our website, including your IP address, browser type, operating system, referring URLs, pages viewed, time spent on pages, and device identifiers. We use cookies and similar tracking technologies to gather this data.',
      'If you interact with us on social media or use third-party authentication services (such as Google) to log into your account, we may receive profile information associated with your social media account.',
    ],
  },
  {
    title: '2. How We Use Your Information',
    content: [
      'We use your personal information to process and fulfil your orders, manage your account, send you order confirmations and shipping updates, and provide customer support.',
      'With your consent, we may use your email address to send you marketing communications about new collections, promotions, and events. You may unsubscribe at any time using the link provided in every email.',
      'We use analytical data to improve our website experience, understand customer preferences, personalise product recommendations, and optimise our marketing efforts.',
      'We may also use your information to detect and prevent fraud, comply with legal obligations, and enforce our terms and conditions.',
    ],
  },
  {
    title: '3. How We Share Your Information',
    content: [
      'We do not sell, rent, or trade your personal information to third parties for their marketing purposes.',
      'We share your information with trusted service providers who assist us in operating our business, including payment processors (Razorpay), shipping and logistics partners, email service providers, and cloud hosting services. These providers are contractually obligated to protect your data and use it only for the services they provide to us.',
      'We may disclose your information if required by law, regulation, legal process, or governmental request, or to protect the rights, property, or safety of Vastra, our customers, or others.',
    ],
  },
  {
    title: '4. Cookies & Tracking Technologies',
    content: [
      'We use essential cookies to enable core website functionality such as user authentication, shopping cart persistence, and security. These cookies are strictly necessary and cannot be disabled.',
      'We use analytical cookies (such as those from Google Analytics) to understand how visitors interact with our website. These cookies collect anonymised data and help us improve the user experience.',
      'You can manage your cookie preferences through your browser settings. Please note that disabling certain cookies may affect the functionality of our website.',
    ],
  },
  {
    title: '5. Data Security',
    content: [
      'We implement industry-standard security measures to protect your personal information, including SSL/TLS encryption for data in transit, encrypted storage for sensitive data, secure payment processing through PCI DSS-compliant partners, and regular security audits.',
      'While we take every reasonable precaution to protect your data, no method of transmission over the Internet or electronic storage is 100% secure. We cannot guarantee the absolute security of your information.',
    ],
  },
  {
    title: '6. Your Rights',
    content: [
      'You have the right to access, correct, or delete your personal information at any time. You can update most of your account information directly through your account settings page.',
      'You have the right to opt out of marketing communications. You can unsubscribe from our emails by clicking the "unsubscribe" link at the bottom of any marketing email or by contacting us directly.',
      'You have the right to request a copy of all personal data we hold about you, to withdraw consent for data processing where consent is the legal basis, and to lodge a complaint with a data protection authority.',
      'To exercise any of these rights, please contact us at privacy@vastra.in or use the contact details provided below.',
    ],
  },
  {
    title: '7. Data Retention',
    content: [
      'We retain your personal information for as long as your account is active or as needed to provide you with our services. Order-related data is retained for a minimum of 8 years to comply with Indian tax and accounting regulations.',
      'If you request deletion of your account, we will remove your personal data from our active systems within 30 days, though some information may be retained in backups or for legal compliance purposes.',
    ],
  },
  {
    title: '8. Children\'s Privacy',
    content: [
      'Our website and services are not directed at children under the age of 18. We do not knowingly collect personal information from children. If we become aware that we have inadvertently collected data from a child, we will take steps to delete it promptly.',
    ],
  },
  {
    title: '9. Changes to This Policy',
    content: [
      'We may update this Privacy Policy from time to time to reflect changes in our practices or applicable laws. We will notify you of any material changes by posting the updated policy on our website and, where appropriate, by sending you an email notification.',
    ],
  },
  {
    title: '10. Contact Us',
    content: [
      'If you have any questions, concerns, or requests regarding this Privacy Policy or your personal data, please contact us:',
      'Email: privacy@vastra.in\nPhone: +91 98765 43210\nAddress: 123 Silk Lane, Varanasi, Uttar Pradesh 221001, India',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-primary-950 text-white py-20 md:py-28 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-white mb-6 tracking-tight">
            Privacy Policy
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
              At Vastra (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or
              &ldquo;our&rdquo;), we are committed to protecting the privacy and
              security of your personal information. This Privacy Policy explains
              how we collect, use, share, and safeguard your data when you visit
              our website at vastra.in, place an order, or interact with us in
              any way.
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
        </div>
      </section>
    </>
  );
}
