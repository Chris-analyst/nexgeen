'use client';

import { WifiOff, RefreshCw, Home, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Network Error Display Component
 *
 * Feature #96: Network error handling on API calls
 *
 * Displays user-friendly network error messages with retry functionality
 *
 * Design System:
 * - Primary: Navy (#001A33)
 * - Secondary: Electric Yellow (#F8FF00)
 * - Accent: Cyan (#00E5FF)
 * - Animations: Framer Motion fade-in/slide-up
 */
interface NetworkErrorDisplayProps {
  message?: string;
  isRetrying?: boolean;
  onRetry?: () => void;
  showHomeLink?: boolean;
  className?: string;
}

export function NetworkErrorDisplay({
  message,
  isRetrying = false,
  onRetry,
  showHomeLink = true,
  className = '',
}: NetworkErrorDisplayProps) {
  const defaultMessage = 'Unable to connect to the server';
  const displayMessage = message || defaultMessage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
      className={`bg-gradient-to-b from-gray-50 to-white rounded-lg p-8 ${className}`}
    >
      {/* Error Icon */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          <div className="absolute inset-0 bg-[#00E5FF] blur-3xl opacity-20 rounded-full"></div>
          <div className="relative bg-white p-4 rounded-full shadow-lg border-2 border-gray-100">
            <WifiOff className="h-12 w-12 text-[#001A33]" />
          </div>
        </div>
      </div>

      {/* Error Message */}
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Connection Failed
        </h3>
        <p className="text-gray-600 max-w-md mx-auto">
          {displayMessage}. Please check your internet connection and try again.
        </p>
      </div>

      {/* Error Details (collapsible) */}
      <details className="mb-6">
        <summary className="cursor-pointer text-sm text-[#001A33] hover:text-[#00E5FF] transition-colors font-medium flex items-center justify-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          What might be causing this
        </summary>
        <div className="mt-3 bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-gray-600">
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-[#00E5FF] mt-1">•</span>
              <span>Your internet connection is unstable or disconnected</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#00E5FF] mt-1">•</span>
              <span>Our server is temporarily unavailable or under heavy load</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#00E5FF] mt-1">•</span>
              <span>A firewall or antivirus is blocking the connection</span>
            </li>
          </ul>
        </div>
      </details>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {onRetry && (
          <button
            onClick={onRetry}
            disabled={isRetrying}
            className="min-h-[48px] px-6 py-3 bg-[#001A33] text-[#F8FF00] rounded-lg font-semibold hover:bg-[#001A33]/90 transition-all duration-200 ease-in-out flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-5 w-5 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? 'Retrying...' : 'Try Again'}
          </button>
        )}

        {showHomeLink && (
          <Link
            href="/"
            className="min-h-[48px] px-6 py-3 border-2 border-[#001A33] text-[#001A33] rounded-lg font-semibold hover:bg-[#001A33] hover:text-[#F8FF00] transition-all duration-200 ease-in-out flex items-center justify-center gap-2"
          >
            <Home className="h-5 w-5" />
            Go to Homepage
          </Link>
        )}
      </div>
    </motion.div>
  );
}

/**
 * Small inline version for use in cards and smaller containers
 */
interface NetworkErrorInlineProps {
  message?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function NetworkErrorInline({
  message,
  onRetry,
  isRetrying = false,
}: NetworkErrorInlineProps) {
  const displayMessage = message || 'Connection failed';

  return (
    <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
      <WifiOff className="h-5 w-5 text-red-600 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-medium text-red-800">{displayMessage}</p>
        <p className="text-xs text-red-600">Please check your connection</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          disabled={isRetrying}
          className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
          Retry
        </button>
      )}
    </div>
  );
}

/**
 * Full-page network error component
 */
interface FullPageNetworkErrorProps {
  message?: string;
  isRetrying?: boolean;
  onRetry?: () => void;
}

export function FullPageNetworkError({
  message,
  isRetrying = false,
  onRetry,
}: FullPageNetworkErrorProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        <NetworkErrorDisplay
          message={message}
          isRetrying={isRetrying}
          onRetry={onRetry}
          showHomeLink={true}
        />

        {/* Additional Help Section */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 mb-3">While you wait, you can:</p>
          <div className="flex flex-wrap gap-3 justify-center">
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
