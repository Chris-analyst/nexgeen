'use client';

import { useState, useEffect } from 'react';
import { NetworkErrorDisplay, NetworkErrorInline, FullPageNetworkError } from '@/components/network-error-display';
import { useApiWithRetry } from '@/lib/hooks/use-api-with-retry';
import { fetchWithTimeout, TimeoutError } from '@/lib/utils/fetch-with-timeout';
import { Wifi, WifiOff, RefreshCw, AlertCircle, Clock } from 'lucide-react';

/**
 * Network Error Test Page
 *
 * Feature #96: Network error handling on API calls
 * Feature #106: API timeout handling
 *
 * This page demonstrates and tests the network error handling system.
 * It allows simulating various network failure scenarios including timeouts.
 */

interface TestResponse {
  message: string;
  timestamp?: string;
  type?: string;
  error?: string;
}

export default function NetworkErrorTestPage() {
  const [testType, setTestType] = useState<string>('success');
  const [delay, setDelay] = useState<number>(1000);
  const [forceOffline, setForceOffline] = useState(false);
  const [shouldFetch, setShouldFetch] = useState(false);
  const [timeoutDuration, setTimeoutDuration] = useState<number>(10000); // 10 second default

  // Custom fetch function that respects the offline toggle and timeout
  const fetchTestData = async (): Promise<TestResponse> => {
    if (forceOffline) {
      // Simulate network being offline by throwing a fetch error
      throw new TypeError('Failed to fetch: Network request failed');
    }

    // Use fetchWithTimeout for all requests except when testing without timeout
    const url = `/api/test/network-error-simulator?type=${testType}&delay=${delay}`;

    try {
      const response = await fetchWithTimeout(url, {
        timeout: timeoutDuration,
      });

      if (!response.ok) {
        // Return the response as an error (will be handled by useApiWithRetry)
        throw Object.assign(new Error('API Error'), {
          response,
          status: response.status,
        });
      }

      return response.json();
    } catch (error) {
      // Re-throw TimeoutError and other errors
      throw error;
    }
  };

  const { data, error, loading, isRetrying, retryCount, isOnline, retry } =
    useApiWithRetry(fetchTestData, {
      maxRetries: 3,
      retryDelay: 1000,
      exponentialBackoff: true,
    }) as { data: TestResponse | null; error: any; loading: boolean; isRetrying: boolean; retryCount: number; isOnline: boolean; retry: () => void };

  // Only fetch when shouldFetch is true (when user clicks Run Test)
  useEffect(() => {
    if (shouldFetch) {
      retry();
      setShouldFetch(false);
    }
  }, [shouldFetch, retry]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-[#001A33] text-[#F8FF00] py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">Network Error Test Page</h1>
          <p className="text-[#F8FF00]/80">
            Feature #96: Network error handling on API calls
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column: Controls */}
          <div className="space-y-6">
            {/* Connection Status Banner */}
            <div
              className={`p-4 rounded-lg flex items-center gap-3 ${
                isOnline
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              {isOnline ? (
                <Wifi className="h-6 w-6 text-green-600" />
              ) : (
                <WifiOff className="h-6 w-6 text-red-600" />
              )}
              <div>
                <p className="font-semibold text-gray-900">
                  {isOnline ? 'You are online' : 'You are offline'}
                </p>
                <p className="text-sm text-gray-600">
                  {isOnline
                    ? 'Network connection is active'
                    : 'Network connection is unavailable'}
                </p>
              </div>
            </div>

            {/* Test Controls */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Test Controls
              </h2>

              <div className="space-y-4">
                {/* Test Type Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Test Scenario:
                  </label>
                  <select
                    value={testType}
                    onChange={e => setTestType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#00E5FF] focus:border-transparent"
                  >
                    <option value="success">✓ Success</option>
                    <option value="random">🎲 Random (50% failure)</option>
                    <option value="500">⚠️ Server Error (500)</option>
                    <option value="503">⚠️ Service Unavailable (503)</option>
                    <option value="timeout">⏱️ Timeout (30s server delay)</option>
                    <option value="timeout-short">⏱️ Timeout Short (15s server delay)</option>
                  </select>
                </div>

                {/* Delay Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Response Delay: {delay}ms
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="5000"
                    step="500"
                    value={delay}
                    onChange={e => setDelay(parseInt(e.target.value, 10))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0ms</span>
                    <span>5s</span>
                  </div>
                </div>

                {/* Timeout Duration Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Client Timeout: {(timeoutDuration / 1000).toFixed(1)}s
                    </div>
                  </label>
                  <input
                    type="range"
                    min="1000"
                    max="30000"
                    step="1000"
                    value={timeoutDuration}
                    onChange={e => setTimeoutDuration(parseInt(e.target.value, 10))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>1s</span>
                    <span>30s</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Request will timeout if server takes longer than this to respond
                  </p>
                </div>

                {/* Force Offline Toggle */}
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <input
                    type="checkbox"
                    id="forceOffline"
                    checked={forceOffline}
                    onChange={e => setForceOffline(e.target.checked)}
                    className="w-5 h-5 text-[#001A33] rounded focus:ring-2 focus:ring-[#00E5FF]"
                  />
                  <label
                    htmlFor="forceOffline"
                    className="flex-1 cursor-pointer"
                  >
                    <p className="font-medium text-gray-900 dark:text-white">
                      Simulate Offline Mode
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Forces network failure without blocking actual API
                    </p>
                  </label>
                </div>

                {/* Refetch Button */}
                <button
                  onClick={() => setShouldFetch(true)}
                  className="w-full min-h-[48px] px-6 py-3 bg-[#001A33] text-[#F8FF00] rounded-lg font-semibold hover:bg-[#001A33]/90 transition-colors duration-200 ease-in-out flex items-center justify-center gap-2 shadow-md"
                >
                  <RefreshCw className="h-5 w-5" />
                  Run Test
                </button>
              </div>
            </div>

            {/* Test Instructions */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-100 dark:border-blue-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                How to Test
              </h3>
              <ol className="text-sm text-gray-700 dark:text-gray-300 space-y-2 list-decimal list-inside">
                <li>Select a test scenario from the dropdown</li>
                <li>Adjust response delay if desired</li>
                <li>Set client timeout (default: 10 seconds)</li>
                <li>Click "Run Test" to trigger the API call</li>
                <li>Observe error handling and retry behavior</li>
                <li>
                  <strong>Timeout Test:</strong> Select "Timeout Short" and set client timeout to 5s
                  to see timeout error
                </li>
                <li>Try "Simulate Offline Mode" to test network failures</li>
                <li>Toggle browser DevTools → Network → "Offline" for real offline testing</li>
              </ol>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            {/* Loading State */}
            {loading && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 border border-gray-200 dark:border-gray-700 shadow-sm text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#001A33] mb-4"></div>
                <p className="text-gray-900 dark:text-white font-medium">
                  {isRetrying ? `Retrying... (Attempt ${retryCount + 1})` : 'Loading...'}
                </p>
                {isRetrying && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Exponential backoff enabled
                  </p>
                )}
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <NetworkErrorDisplay
                message={error.userMessage}
                isRetrying={isRetrying}
                onRetry={retry}
                showHomeLink={false}
              />
            )}

            {/* Success State */}
            {data && !loading && !error && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-green-100 p-2 rounded-full">
                    <AlertCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      Test Passed
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      API call succeeded
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                  <pre className="text-sm text-gray-700 dark:text-gray-300 overflow-x-auto">
                    {JSON.stringify(data, null, 2)}
                  </pre>
                </div>

                {retryCount > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-semibold">Note:</span> This request
                      succeeded after {retryCount} retry attempt
                      {retryCount > 1 ? 's' : ''}.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Retry Counter */}
            {retryCount > 0 && !loading && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-800">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <span className="font-semibold">Retry Count:</span>{' '}
                  {retryCount} / 3 attempts
                </p>
              </div>
            )}

            {/* Initial State */}
            {!loading && !error && !data && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 border border-gray-200 dark:border-gray-700 shadow-sm text-center">
                <Wifi className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Ready to Test
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Select a test scenario and click "Run Test" to begin
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
