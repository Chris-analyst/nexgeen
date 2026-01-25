import { redirect } from 'next/navigation';
import Link from 'next/link';

interface PageProps {
  searchParams: { session_id?: string };
}

/**
 * Processing page - shown when payment is successful but webhook hasn't finished yet
 * This page auto-refreshes to check if enrollment is ready
 */
export default async function ProgramProcessingPage({ searchParams }: PageProps) {
  const sessionId = searchParams.session_id;

  if (!sessionId) {
    redirect('/programs');
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        {/* Processing Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 md:p-12">
          {/* Loading Animation */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          {/* Processing Message */}
          <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-4">
            Processing Your Enrollment
          </h1>
          <p className="text-xl text-center text-gray-600 dark:text-gray-300 mb-8">
            We're setting up your learning environment. This usually takes just a few seconds...
          </p>

          {/* Auto-refresh info */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 mb-8">
            <p className="text-center text-gray-700 dark:text-gray-300">
              This page will automatically check for your enrollment status.
            </p>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">
              If you're not redirected within 30 seconds, please contact support.
            </p>
          </div>

          {/* Manual refresh button */}
          <div className="text-center mb-8">
            <Link
              href={`/api/stripe/checkout?session_id=${sessionId}`}
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
            >
              Check Status
            </Link>
          </div>

          {/* Support info */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>Session ID: {sessionId}</p>
            <p className="mt-2">
              Need help?{' '}
              <Link href="/contact" className="text-blue-600 hover:text-blue-700">
                Contact Support
              </Link>
            </p>
          </div>
        </div>

        {/* Auto-refresh script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Auto-refresh every 3 seconds to check if enrollment is ready
              let attempts = 0;
              const maxAttempts = 10;
              const refreshInterval = setInterval(() => {
                attempts++;
                if (attempts >= maxAttempts) {
                  clearInterval(refreshInterval);
                  return;
                }
                window.location.href = '/api/stripe/checkout?session_id=${sessionId}';
              }, 3000);
            `,
          }}
        />
      </div>
    </div>
  );
}
