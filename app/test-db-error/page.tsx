'use client';

import { useState } from 'react';
import { Database, RefreshCw } from 'lucide-react';

/**
 * Test page for Feature #107: Database connection error handling
 *
 * This page allows testing database error handling by:
 * 1. Fetching from a working API (normal state)
 * 2. Fetching from an API that simulates database errors
 * 3. Fetching from an API with real connection errors
 */
export default function TestDatabaseErrorPage() {
  const [status, setStatus] = useState<{
    loading: boolean;
    error: string | null;
    data: any;
  }>({
    loading: false,
    error: null,
    data: null,
  });

  const testNormalAPI = async () => {
    setStatus({ loading: true, error: null, data: null });
    try {
      const response = await fetch('/api/programs');
      const data = await response.json();
      setStatus({ loading: false, error: null, data: `Success! Got ${data.length} programs` });
    } catch (error: any) {
      setStatus({ loading: false, error: error.message, data: null });
    }
  };

  const testSimulatedError = async () => {
    setStatus({ loading: true, error: null, data: null });
    try {
      const response = await fetch('/api/test/feature-107-db-error');
      const result = await response.json();
      if (result.error && result.error.isConnectionError) {
        setStatus({
          loading: false,
          error: result.error.userMessage,
          data: `Status: ${result.error.statusCode}, Retry: ${result.error.shouldRetry}`,
        });
      } else {
        setStatus({ loading: false, error: 'Test failed', data: null });
      }
    } catch (error: any) {
      setStatus({ loading: false, error: error.message, data: null });
    }
  };

  const testRealConnectionError = async () => {
    setStatus({ loading: true, error: null, data: null });
    try {
      const response = await fetch('/api/test/feature-107-real-db-error');
      const result = await response.json();
      if (result.error && result.error.isConnectionError) {
        setStatus({
          loading: false,
          error: result.error.userMessage,
          data: `Status: ${result.error.statusCode}, Retry: ${result.error.shouldRetry}`,
        });
      } else {
        setStatus({ loading: false, error: 'Test failed - connection error not detected', data: null });
      }
    } catch (error: any) {
      setStatus({ loading: false, error: error.message, data: null });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Database className="h-16 w-16 text-[#001A33]" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Feature #107: Database Error Handling Test
          </h1>
          <p className="text-xl text-gray-600">
            Test the database connection error handling implementation
          </p>
        </div>

        {/* Test Buttons */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Test Scenarios</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <button
              onClick={testNormalAPI}
              disabled={status.loading}
              className="min-h-[48px] px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Database className="h-5 w-5" />
              Test Normal API
            </button>

            <button
              onClick={testSimulatedError}
              disabled={status.loading}
              className="min-h-[48px] px-6 py-3 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Database className="h-5 w-5" />
              Test Simulated Error
            </button>

            <button
              onClick={testRealConnectionError}
              disabled={status.loading}
              className="min-h-[48px] px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Database className="h-5 w-5" />
              Test Real Connection Error
            </button>
          </div>
        </div>

        {/* Results */}
        {status.loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
            <RefreshCw className="h-8 w-8 text-blue-600 mx-auto mb-4 animate-spin" />
            <p className="text-lg text-blue-900">Testing...</p>
          </div>
        )}

        {status.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-8">
            <h3 className="text-xl font-semibold text-red-900 mb-2">Error Detected</h3>
            <p className="text-red-800 mb-4">{status.error}</p>
            {status.data && (
              <div className="bg-white rounded p-4">
                <p className="text-sm text-gray-600 font-mono">{status.data}</p>
              </div>
            )}
          </div>
        )}

        {status.data && !status.error && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-8">
            <h3 className="text-xl font-semibold text-green-900 mb-2">Success</h3>
            <p className="text-green-800">{status.data}</p>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 mt-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Feature #107 Requirements</h3>
          <ol className="space-y-2 text-gray-700">
            <li className="flex gap-2">
              <span className="font-semibold">1.</span>
              <span>Stop PostgreSQL server (simulated by real connection error test)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">2.</span>
              <span>Navigate to app (already on test page)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">3.</span>
              <span>Attempt to load data (click test buttons above)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">4.</span>
              <span>Verify &apos;Service temporarily unavailable&apos; error appears ✓</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">5.</span>
              <span>Verify helpful message (see error display above)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">6.</span>
              <span>Start database again (normal API test)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">7.</span>
              <span>Retry request (click &quot;Test Normal API&quot;)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">8.</span>
              <span>Verify success (see green success message)</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
