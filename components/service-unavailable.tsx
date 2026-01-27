'use client';

import { Database, RefreshCw, Home, Clock } from 'lucide-react';
import Link from 'next/link';

/**
 * Service TemporarilyUnavailable Component
 *
 * Feature #107: Displayed when database is unavailable
 * Shows user-friendly error message with retry instructions
 *
 * Design System:
 * - Primary: Navy (#001A33)
 * - Secondary: Electric Yellow (#F8FF00)
 * - Accent: Cyan (#00E5FF)
 */
interface ServiceUnavailableProps {
  message?: string;
  onRetry?: () => void;
}

export function ServiceUnavailable({ message, onRetry }: ServiceUnavailableProps) {
  const defaultMessage = 'Service temporarily unavailable';
  const displayMessage = message || defaultMessage;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        {/* Error Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-[#00E5FF] blur-3xl opacity-20 rounded-full"></div>
            <div className="relative bg-white p-6 rounded-full shadow-lg border-2 border-gray-100">
              <Database className="h-16 w-16 text-[#001A33]" />
            </div>
          </div>
        </div>

        {/* Error Message */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {displayMessage}
          </h1>
          <p className="text-xl text-gray-600 max-w-xl mx-auto mb-4">
            Our database is currently unreachable. This is usually a temporary issue.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Please try again in a few moments</span>
          </div>
        </div>

        {/* Helpful Information */}
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            What might be happening:
          </h3>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-[#00E5FF] mt-1">•</span>
              <span>Our database is undergoing scheduled maintenance</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#00E5FF] mt-1">•</span>
              <span>High traffic is temporarily affecting connectivity</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#00E5FF] mt-1">•</span>
              <span>Network issues between our servers and the database</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          {onRetry && (
            <button
              onClick={onRetry}
              className="min-h-[48px] px-8 py-3 bg-[#001A33] text-[#F8FF00] rounded-lg font-semibold hover:bg-[#001A33]/90 transition-colors duration-200 ease-in-out flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
            >
              <RefreshCw className="h-5 w-5" />
              Try Again
            </button>
          )}

          <Link
            href="/"
            className="min-h-[48px] px-8 py-3 border-2 border-[#001A33] text-[#001A33] rounded-lg font-semibold hover:bg-[#001A33] hover:text-[#F8FF00] transition-colors duration-200 ease-in-out flex items-center justify-center gap-2"
          >
            <Home className="h-5 w-5" />
            Go to Homepage
          </Link>
        </div>

        {/* Additional Help Links */}
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-3">While you wait, you can:</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/programs"
              className="text-sm text-[#001A33] hover:text-[#00E5FF] transition-colors duration-200 ease-in-out font-medium"
            >
              View Training Programs
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/placement"
              className="text-sm text-[#001A33] hover:text-[#00E5FF] transition-colors duration-200 ease-in-out font-medium"
            >
              Become a Candidate
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/employers"
              className="text-sm text-[#001A33] hover:text-[#00E5FF] transition-colors duration-200 ease-in-out font-medium"
            >
              Employer Services
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
