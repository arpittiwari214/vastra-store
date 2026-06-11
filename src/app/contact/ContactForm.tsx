'use client';

import { useState, type FormEvent } from 'react';
import { Send, CheckCircle } from 'lucide-react';

const subjects = [
  'General Inquiry',
  'Order Status',
  'Custom / Bridal Order',
  'Shipping & Delivery',
  'Returns & Exchanges',
  'Product Availability',
  'Wholesale / Bulk Order',
  'Other',
];

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission delay
    await new Promise((resolve) => setTimeout(resolve, 1200));

    setIsSubmitting(false);
    setIsSuccess(true);
  }

  if (isSuccess) {
    return (
      <div className="bg-white border border-neutral-200 rounded-sm p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-success-500/10 flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-success-500" />
        </div>
        <h3 className="text-2xl font-serif text-primary-950 mb-3">
          Message Sent Successfully
        </h3>
        <p className="text-neutral-500 font-sans mb-8 max-w-md mx-auto">
          Thank you for reaching out. Our team will get back to you within 24
          hours during business days.
        </p>
        <button
          onClick={() => setIsSuccess(false)}
          className="text-sm text-secondary-600 hover:text-secondary-700 underline underline-offset-4 font-sans transition-colors"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs tracking-[0.15em] uppercase text-neutral-600 mb-2 font-sans font-medium"
          >
            Full Name <span className="text-error-500">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            placeholder="Your full name"
            className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-sm text-sm font-sans text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-secondary-500 focus:ring-1 focus:ring-secondary-500 transition-colors"
          />
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs tracking-[0.15em] uppercase text-neutral-600 mb-2 font-sans font-medium"
          >
            Email Address <span className="text-error-500">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-sm text-sm font-sans text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-secondary-500 focus:ring-1 focus:ring-secondary-500 transition-colors"
          />
        </div>
      </div>

      {/* Subject */}
      <div>
        <label
          htmlFor="contact-subject"
          className="block text-xs tracking-[0.15em] uppercase text-neutral-600 mb-2 font-sans font-medium"
        >
          Subject <span className="text-error-500">*</span>
        </label>
        <select
          id="contact-subject"
          name="subject"
          required
          defaultValue=""
          className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-sm text-sm font-sans text-neutral-900 focus:outline-none focus:border-secondary-500 focus:ring-1 focus:ring-secondary-500 transition-colors appearance-none"
        >
          <option value="" disabled>
            Select a subject
          </option>
          {subjects.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs tracking-[0.15em] uppercase text-neutral-600 mb-2 font-sans font-medium"
        >
          Message <span className="text-error-500">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          placeholder="Tell us how we can help you..."
          className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-sm text-sm font-sans text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-secondary-500 focus:ring-1 focus:ring-secondary-500 transition-colors resize-none"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 bg-primary-950 text-white px-10 py-4 text-sm tracking-[0.2em] uppercase font-sans font-medium hover:bg-secondary-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-300 rounded-sm"
      >
        {isSubmitting ? (
          <>
            <svg
              className="animate-spin w-4 h-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Sending...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
