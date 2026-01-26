'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, Home, Mail, RefreshCw } from 'lucide-react';

/**
 * Global Error Boundary Component
 *
 * Catches and displays 500 errors and other server-side errors.
 * Provides users with helpful navigation options and support contact info.
 *
 * Design System:
 * - Primary: Navy (#001A33)
 * - Secondary: Electric Yellow (#F8FF00)
 * - Accent: Cyan (#00E5FF)
 * - Animations: Framer Motion fade-in (200ms)
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        {/* Error Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-[#00E5FF] blur-3xl opacity-20 rounded-full"></div>
            <div className="relative bg-white p-6 rounded-full shadow-lg border-2 border-gray-100">
              <AlertCircle className="h-16 w-16 text-[#001A33]" />
            </div>
          </div>
        </div>

        {/* Error Message */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Oops! Something went wrong
          </h1>
          <p className="text-xl text-gray-600 max-w-xl mx-auto">
            We encountered an unexpected error. Don&apos;t worry, our team has been notified
            and we&apos;re working to fix it.
          </p>
        </div>

        {/* Error Code (for development) */}
        {process.env.NODE_ENV === 'development' && error.digest && (
          <div className="bg-gray-100 rounded-lg p-4 mb-8">
            <p className="text-sm font-mono text-gray-600">
              Error ID: <code className="bg-white px-2 py-1 rounded">{error.digest}</code>
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button
            onClick={reset}
            className="min-h-[48px] px-8 py-3 bg-[#001A33] text-[#F8FF00] rounded-lg font-semibold hover:bg-[#001A33]/90 transition-colors duration-200 ease-in-out flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            <RefreshCw className="h-5 w-5" />
            Try Again
          </button>

          <Link
            href="/"
            className="min-h-[48px] px-8 py-3 border-2 border-[#001A33] text-[#001A33] rounded-lg font-semibold hover:bg-[#001A33] hover:text-[#F8FF00] transition-colors duration-200 ease-in-out flex items-center justify-center gap-2"
          >
            <Home className="h-5 w-5" />
            Go to Homepage
          </Link>
        </div>

        {/* Support Section */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-8 border border-blue-100">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="bg-[#001A33] p-3 rounded-lg">
                <Mail className="h-6 w-6 text-[#F8FF00]" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Need immediate help?
              </h3>
              <p className="text-gray-600 mb-4">
                Our support team is here to assist you. Reach out and we&apos;ll get back to you
                within 24 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="mailto:support@nexgeen.com"
                  className="text-[#001A33] font-semibold hover:text-[#00E5FF] transition-colors duration-200 ease-in-out flex items-center gap-2"
                >
                  <Mail className="h-4 w-4" />
                  support@nexgeen.com
                </a>
                <span className="hidden sm:inline text-gray-300">•</span>
                <Link
                  href="/employers"
                  className="text-[#001A33] font-semibold hover:text-[#00E5FF] transition-colors duration-200 ease-in-out"
                >
                  Book a Consultation
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Help Links */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 mb-3">You might also be looking for:</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/programs"
              className="text-sm text-[#001A33] hover:text-[#00E5FF] transition-colors duration-200 ease-in-out font-medium"
            >
              Training Programs
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/candidates"
              className="text-sm text-[#001A33] hover:text-[#00E5FF] transition-colors duration-200 ease-in-out font-medium"
            >
              Browse Candidates
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/placement"
              className="text-sm text-[#001A33] hover:text-[#00E5FF] transition-colors duration-200 ease-in-out font-medium"
            >
              Become a Candidate
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
