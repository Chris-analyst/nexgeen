import Link from 'next/link';
import { Home, Search, ArrowRight } from 'lucide-react';

/**
 * Global 404 Not Found Page
 *
 * Displays when a user navigates to a non-existent route.
 * Provides helpful navigation options and maintains brand consistency.
 *
 * Design System:
 * - Primary: Navy (#001A33)
 * - Secondary: Electric Yellow (#F8FF00)
 * - Accent: Cyan (#00E5FF)
 */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        {/* 404 Number */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-[#F8FF00] blur-3xl opacity-30 rounded-full"></div>
            <h1 className="relative text-9xl font-bold text-[#001A33] tracking-tight">
              404
            </h1>
          </div>
        </div>

        {/* Error Message */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h2>
          <p className="text-xl text-gray-600 max-w-xl mx-auto">
            The page you&apos;re looking for might have been removed, had its name changed,
            or is temporarily unavailable.
          </p>
        </div>

        {/* Helpful Suggestions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              <div className="bg-[#00E5FF]/10 p-2 rounded-lg">
                <Search className="h-5 w-5 text-[#00E5FF]" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">What can you do?</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Check the URL for typos and try again</li>
                <li>• Use the navigation menu to find what you need</li>
                <li>• Browse our programs or candidate database</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link
            href="/"
            className="min-h-[48px] px-8 py-3 bg-[#001A33] text-[#F8FF00] rounded-lg font-semibold hover:bg-[#001A33]/90 transition-colors duration-200 ease-in-out flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            <Home className="h-5 w-5" />
            Go to Homepage
          </Link>

          <Link
            href="/programs"
            className="min-h-[48px] px-8 py-3 border-2 border-[#001A33] text-[#001A33] rounded-lg font-semibold hover:bg-[#001A33] hover:text-[#F8FF00] transition-colors duration-200 ease-in-out flex items-center justify-center gap-2 group"
          >
            Browse Programs
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-200 ease-in-out" />
          </Link>
        </div>

        {/* Quick Links */}
        <div className="bg-gradient-to-r from-[#001A33] to-[#002247] rounded-2xl p-8 text-white">
          <h3 className="text-lg font-semibold mb-4">Popular Pages</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <Link
              href="/programs"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 transition-colors duration-200 ease-in-out group"
            >
              <div className="bg-[#F8FF00] p-2 rounded-lg">
                <Search className="h-5 w-5 text-[#001A33]" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Training Programs</p>
                <p className="text-sm text-gray-300">Self-paced & instructor-led</p>
              </div>
              <ArrowRight className="h-5 w-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 ease-in-out" />
            </Link>

            <Link
              href="/candidates"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 transition-colors duration-200 ease-in-out group"
            >
              <div className="bg-[#00E5FF] p-2 rounded-lg">
                <Search className="h-5 w-5 text-[#001A33]" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Browse Candidates</p>
                <p className="text-sm text-gray-300">Find top talent</p>
              </div>
              <ArrowRight className="h-5 w-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 ease-in-out" />
            </Link>

            <Link
              href="/placement"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 transition-colors duration-200 ease-in-out group"
            >
              <div className="bg-[#F8FF00] p-2 rounded-lg">
                <Home className="h-5 w-5 text-[#001A33]" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Placement Services</p>
                <p className="text-sm text-gray-300">Get hired by top employers</p>
              </div>
              <ArrowRight className="h-5 w-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 ease-in-out" />
            </Link>

            <Link
              href="/employers"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 transition-colors duration-200 ease-in-out group"
              >
              <div className="bg-[#00E5FF] p-2 rounded-lg">
                <Search className="h-5 w-5 text-[#001A33]" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Employer Services</p>
                <p className="text-sm text-gray-300">Hire NexGeen graduates</p>
              </div>
              <ArrowRight className="h-5 w-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 ease-in-out" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
