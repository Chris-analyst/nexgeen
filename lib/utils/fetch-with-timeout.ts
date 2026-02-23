/**
 * Fetch with Timeout Utility
 *
 * Feature #106: API timeout handling
 *
 * Provides a wrapper around fetch that enforces a timeout using AbortController.
 * If the request takes longer than the specified timeout, it will be aborted
 * and a timeout error will be thrown.
 */

/**
 * TimeoutError - thrown when a fetch request exceeds the timeout duration
 */
export class TimeoutError extends Error {
  public readonly timeout: number;
  public readonly isTimeout: boolean = true;

  constructor(timeout: number) {
    super(`Request timed out after ${timeout}ms`);
    this.name = 'TimeoutError';
    this.timeout = timeout;
  }
}

/**
 * Configuration for fetch with timeout
 */
export interface FetchWithTimeoutOptions extends RequestInit {
  timeout?: number; // Timeout in milliseconds (default: 10000ms = 10 seconds)
}

/**
 * Wraps fetch with timeout support using AbortController
 *
 * @param url - The URL to fetch
 * @param options - Fetch options with optional timeout
 * @returns Promise<Response> - The fetch response
 * @throws TimeoutError if the request exceeds the timeout
 * @throws Error for other fetch failures
 *
 * @example
 * ```ts
 * // Fetch with 5 second timeout
 * const response = await fetchWithTimeout('/api/data', { timeout: 5000 });
 *
 * // Fetch with default 10 second timeout
 * const response = await fetchWithTimeout('/api/data');
 * ```
 */
export async function fetchWithTimeout(
  url: string,
  options: FetchWithTimeoutOptions = {}
): Promise<Response> {
  const { timeout = 10000, ...fetchOptions } = options;

  // Create an AbortController for timeout
  const controller = new AbortController();
  const { signal } = controller;

  // Set up timeout
  let timeoutId: NodeJS.Timeout | undefined;
  if (timeout > 0) {
    timeoutId = setTimeout(() => {
      controller.abort();
    }, timeout);
  }

  try {
    // Perform the fetch with the abort signal
    const response = await fetch(url, {
      ...fetchOptions,
      signal, // Pass the abort signal to fetch
    });

    // Clear the timeout if the request completed in time
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    return response;
  } catch (error) {
    // Clear the timeout if an error occurred
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    // Check if the error was caused by the abort (timeout)
    if (error instanceof Error && error.name === 'AbortError') {
      throw new TimeoutError(timeout);
    }

    // Re-throw other errors
    throw error;
  }
}

/**
 * Wrapper for fetch with timeout that returns a more detailed error object
 *
 * @param url - The URL to fetch
 * @param options - Fetch options with optional timeout
 * @returns Object with response, timedOut flag, and timeout duration
 */
export async function fetchWithTimeoutDetails(
  url: string,
  options: FetchWithTimeoutOptions = {}
): Promise<{
  response: Response;
  timedOut: boolean;
  timeout: number;
  duration: number;
}> {
  const timeout = options.timeout || 10000;
  const startTime = Date.now();

  try {
    const response = await fetchWithTimeout(url, options);
    const duration = Date.now() - startTime;

    return {
      response,
      timedOut: false,
      timeout,
      duration,
    };
  } catch (error) {
    if (error instanceof TimeoutError) {
      throw {
        timedOut: true,
        timeout,
        message: `Request timed out after ${timeout}ms`,
        error,
      };
    }
    throw error;
  }
}

/**
 * Default timeout values for different types of requests
 */
export const DEFAULT_TIMEOUTS = {
  /** Quick API calls (e.g., validation, health checks) */
  QUICK: 5000, // 5 seconds

  /** Standard API calls (e.g., fetching data) */
  STANDARD: 10000, // 10 seconds

  /** Long-running operations (e.g., file uploads, complex queries) */
  LONG: 30000, // 30 seconds

  /** Very long operations (e.g., generating reports, large exports) */
  VERY_LONG: 60000, // 60 seconds
} as const;

/**
 * Fetch with predefined timeout based on operation type
 *
 * @param url - The URL to fetch
 * @param operationType - Type of operation (determines timeout)
 * @param options - Additional fetch options
 * @returns Promise<Response>
 */
export async function fetchWithPredefinedTimeout(
  url: string,
  operationType: keyof typeof DEFAULT_TIMEOUTS = 'STANDARD',
  options: Omit<FetchWithTimeoutOptions, 'timeout'> = {}
): Promise<Response> {
  const timeout = DEFAULT_TIMEOUTS[operationType];
  return fetchWithTimeout(url, { ...options, timeout });
}
