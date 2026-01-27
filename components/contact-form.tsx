'use client';

import { useState, FormEvent } from 'react';
import { Mail, Phone, Loader2 } from 'lucide-react';

interface FormData {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  requirements: string;
}

interface FormErrors {
  companyName?: string;
  contactName?: string;
  email?: string;
  requirements?: string;
}

export function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    requirements: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.contactName.trim()) {
      newErrors.contactName = 'Contact person name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.requirements.trim()) {
      newErrors.requirements = 'Hiring requirements are required';
    } else if (formData.requirements.trim().length < 10) {
      newErrors.requirements = 'Please provide at least 10 characters for your requirements';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Make real API call to persist employer inquiry
      const response = await fetch('/api/employer/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: formData.companyName,
          contactName: formData.contactName,
          email: formData.email,
          phone: formData.phone,
          requirements: formData.requirements,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit inquiry');
      }

      setIsSubmitted(true);

      // Reset form after successful submission
      setFormData({
        companyName: '',
        contactName: '',
        email: '',
        phone: '',
        requirements: '',
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'An error occurred while submitting the form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));

    // Clear error for this field when user starts typing
    if (errors[id as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [id]: undefined }));
    }
  };

  if (isSubmitted) {
    return (
      <section id="contact" className="py-32 bg-secondary/20 relative">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto rounded-[3rem] bg-white dark:bg-slate-900 shadow-2xl overflow-hidden border border-border">
            <div className="grid md:grid-cols-5">
              {/* Left Side - Contact Info */}
              <div className="md:col-span-2 bg-primary p-12 text-white space-y-12">
                <div className="space-y-4">
                  <h3 className="text-white">Send Us Your Requirements</h3>
                  <p className="text-white/70">
                    Ready to find your next engineer? Tell us what you need and we'll match you with the
                    best talent.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                      <Mail className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold">employers@nexgeen.com</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                      <Phone className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold">Contact Support</span>
                  </div>
                </div>
              </div>

              {/* Right Side - Success Message */}
              <div className="md:col-span-3 p-12 flex items-center justify-center">
                <div className="text-center space-y-6">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <svg
                      className="w-10 h-10 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Thank You for Your Inquiry!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    We have received your message and will get back to you within <strong>24 hours</strong>.
                  </p>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="mt-4 text-primary hover:underline font-semibold"
                  >
                    Submit another inquiry
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="py-32 bg-secondary/20 relative">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto rounded-[3rem] bg-white dark:bg-slate-900 shadow-2xl overflow-hidden border border-border">
          <div className="grid md:grid-cols-5">
            {/* Left Side - Contact Info */}
            <div className="md:col-span-2 bg-primary p-12 text-white space-y-12">
              <div className="space-y-4">
                <h3 className="text-white">Send Us Your Requirements</h3>
                <p className="text-white/70">
                  Ready to find your next engineer? Tell us what you need and we'll match you with the
                  best talent.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">employers@nexgeen.com</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <Phone className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold">Contact Support</span>
                </div>
              </div>
            </div>

            {/* Right Side - Form */}
            <div className="md:col-span-3 p-12">
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Company Name<span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      id="companyName"
                      type="text"
                      placeholder="Your company name"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent transition bg-secondary/50 rounded-2xl dark:bg-slate-800 dark:text-white ${
                        errors.companyName
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500 dark:border-gray-600'
                      }`}
                      aria-invalid={errors.companyName ? 'true' : 'false'}
                      aria-describedby={errors.companyName ? 'companyName-error' : undefined}
                    />
                    {errors.companyName && (
                      <p id="companyName-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.companyName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contactName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Contact Person<span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      id="contactName"
                      type="text"
                      placeholder="Your name"
                      value={formData.contactName}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent transition bg-secondary/50 rounded-2xl dark:bg-slate-800 dark:text-white ${
                        errors.contactName
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500 dark:border-gray-600'
                      }`}
                      aria-invalid={errors.contactName ? 'true' : 'false'}
                      aria-describedby={errors.contactName ? 'contactName-error' : undefined}
                    />
                    {errors.contactName && (
                      <p id="contactName-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.contactName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Email<span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="your.email@company.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent transition bg-secondary/50 rounded-2xl dark:bg-slate-800 dark:text-white ${
                        errors.email
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500 dark:border-gray-600'
                      }`}
                      aria-invalid={errors.email ? 'true' : 'false'}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Phone (Optional)
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      placeholder="+1 234 567 8900"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent transition bg-secondary/50 border-none rounded-2xl dark:bg-slate-800 dark:text-white dark:border-gray-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Hiring Requirements<span className="text-red-500 ml-1">*</span>
                  </label>
                  <textarea
                    id="requirements"
                    rows={4}
                    placeholder="Describe the positions you're looking to fill and required skills..."
                    value={formData.requirements}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent transition bg-secondary/50 rounded-2xl dark:bg-slate-800 dark:text-white ${
                      errors.requirements
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-blue-500 dark:border-gray-600'
                    }`}
                    aria-invalid={errors.requirements ? 'true' : 'false'}
                    aria-describedby={errors.requirements ? 'requirements-error' : undefined}
                  />
                  {errors.requirements && (
                    <p id="requirements-error" className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.requirements}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm text-red-600 dark:text-red-400">{submitError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:shadow-xl hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Inquiry'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
