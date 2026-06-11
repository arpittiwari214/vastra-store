import type { Metadata } from 'next';
import { MapPin, Mail, Phone, Clock, MessageCircle } from 'lucide-react';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us | Vastra',
  description:
    'Get in touch with Vastra. We\'d love to hear from you — whether it\'s about an order, a custom request, or just to say hello.',
};

const contactDetails = [
  {
    icon: MapPin,
    label: 'Visit Us',
    lines: ['123 Silk Lane', 'Varanasi, Uttar Pradesh 221001', 'India'],
  },
  {
    icon: Mail,
    label: 'Email Us',
    lines: ['hello@vastra.in'],
    href: 'mailto:hello@vastra.in',
  },
  {
    icon: Phone,
    label: 'Call Us',
    lines: ['+91 98765 43210'],
    href: 'tel:+919876543210',
  },
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    lines: ['+91 98765 43210'],
    href: 'https://wa.me/919876543210',
  },
];

export default function ContactPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-primary-950 text-white py-20 md:py-28 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-secondary-400 tracking-[0.35em] uppercase text-sm mb-6 font-sans">
            We&apos;d Love to Hear From You
          </p>
          <h1 className="text-5xl md:text-7xl font-serif text-white mb-6 tracking-tight">
            Get in Touch
          </h1>
          <div className="w-16 h-px bg-secondary-500 mx-auto mb-8" />
          <p className="text-neutral-300 text-lg leading-relaxed max-w-2xl mx-auto font-sans">
            Whether you have a question about our sarees, need styling advice,
            or want to place a custom order — our team is here to help.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary-500 to-transparent" />
      </section>

      {/* Contact Content */}
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">
            {/* Contact Form */}
            <div className="lg:col-span-3">
              <h2 className="text-2xl md:text-3xl font-serif text-primary-950 mb-2">
                Send Us a Message
              </h2>
              <p className="text-neutral-500 font-sans mb-8">
                Fill out the form below and we&apos;ll get back to you within 24
                hours.
              </p>
              <ContactForm />
            </div>

            {/* Contact Information */}
            <div className="lg:col-span-2">
              <div className="bg-primary-950 text-white rounded-sm p-8 md:p-10 h-full">
                <h3 className="text-xl font-serif text-white mb-2">
                  Contact Information
                </h3>
                <p className="text-neutral-400 text-sm font-sans mb-10">
                  Reach out to us through any of these channels.
                </p>

                <div className="space-y-8">
                  {contactDetails.map((detail) => {
                    const Icon = detail.icon;
                    const content = (
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Icon className="w-4 h-4 text-secondary-400" />
                        </div>
                        <div>
                          <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 mb-1 font-sans font-medium">
                            {detail.label}
                          </p>
                          {detail.lines.map((line) => (
                            <p
                              key={line}
                              className="text-neutral-200 text-sm font-sans"
                            >
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    );
                    return detail.href ? (
                      <a
                        key={detail.label}
                        href={detail.href}
                        target={detail.href.startsWith('http') ? '_blank' : undefined}
                        rel={detail.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="block hover:opacity-80 transition-opacity"
                      >
                        {content}
                      </a>
                    ) : (
                      <div key={detail.label}>{content}</div>
                    );
                  })}
                </div>

                {/* Business Hours */}
                <div className="mt-10 pt-8 border-t border-white/10">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Clock className="w-4 h-4 text-secondary-400" />
                    </div>
                    <div>
                      <p className="text-xs tracking-[0.2em] uppercase text-secondary-400 mb-1 font-sans font-medium">
                        Business Hours
                      </p>
                      <p className="text-neutral-200 text-sm font-sans">
                        Monday – Saturday
                      </p>
                      <p className="text-neutral-200 text-sm font-sans">
                        10:00 AM – 7:00 PM IST
                      </p>
                      <p className="text-neutral-400 text-xs font-sans mt-1">
                        Closed on Sundays &amp; Public Holidays
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
