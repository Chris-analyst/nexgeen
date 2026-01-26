import Link from 'next/link';

export default function ProgramNotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          {/* 404 Icon */}
          <div className="mb-8">
            <svg
              className="mx-auto h-32 w-32 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"
              />
            </svg>
          </div>

          {/* Error Message */}
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Program Not Found
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            The training program you&apos;re looking for doesn&apos;t exist, has been removed,
            or the URL may be incorrect.
          </p>

          {/* Helpful Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/programs"
              className="px-6 py-3 bg-[#001A33] text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 ease-in-out duration-200 ease-in-out font-medium"
            >
              Browse All Programs
            </Link>

            <Link
              href="/"
              className="px-6 py-3 border border-gray-300 text-gray-700 dark:text-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 ease-in-out duration-200 ease-in-out font-medium"
            >
              Go to Homepage
            </Link>
          </div>

          {/* Additional Help */}
          <div className="mt-12 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Looking for something specific?</strong> You can search for programs
              by topic, skill level, or career path on our programs page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
