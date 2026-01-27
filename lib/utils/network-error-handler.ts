/**
 * Network Error Handler Utility
 *
 * Feature #96: Network error handling on API calls
 * Feature #106: API timeout handling
 *
 * Provides utilities for detecting and handling network failures
 * in a user-friendly way with retry capabilities and timeout support.
 */

export interface NetworkError {
  isNetworkError: boolean;
  isTimeout: boolean;
  isServerError: boolean;
  userMessage: string;
  shouldRetry: boolean;
  retryable: boolean;
}

/**
 * Error types that indicate network issues
 */
const NETWORK_ERROR_PATTERNS = [
  'network',
  'offline',
  'internet',
  'connection',
  'fetch failed',
  'ECONNREFUSED',
  'ENOTFOUND',
  'ECONNRESET',
  'ETIMEDOUT',
  'socket hang up',
  'failed to fetch',
  'NetworkError',
  'TypeError',
];

/**
 * Timeout error patterns
 */
const TIMEOUT_ERROR_PATTERNS = [
  'timeout',
  'timed out',
  'ETIMEDOUT',
];

/**
 * Detects if an error is a network error
 * @param error - The error object from fetch or other API calls
 * @returns A NetworkError object with user-friendly information
 */
export function handleNetworkError(error: unknown): NetworkError {
  // Default error response
  const defaultError: NetworkError = {
    isNetworkError: false,
    isTimeout: false,
    isServerError: false,
    userMessage: 'An unexpected error occurred. Please try again.',
    shouldRetry: true,
    retryable: true,
  };

  if (!error) {
    return defaultError;
  }

  // Convert error to string for pattern matching
  const errorString = String(error);
  const errorMessage = error instanceof Error ? error.message : errorString;
  const errorName = error instanceof Error ? error.name : '';

  // Check for TypeError (typically network failure in fetch)
  if (errorName === 'TypeError' && errorMessage.includes('fetch')) {
    return {
      isNetworkError: true,
      isTimeout: false,
      isServerError: false,
      userMessage: 'Network connection failed. Please check your internet connection and try again.',
      shouldRetry: true,
      retryable: true,
    };
  }

  // Check for timeout patterns
  const hasTimeoutPattern = TIMEOUT_ERROR_PATTERNS.some(pattern =>
    errorMessage.toLowerCase().includes(pattern.toLowerCase())
  );

  // Check for TimeoutError (Feature #106)
  const isTimeoutError =
    hasTimeoutPattern ||
    errorName === 'TimeoutError' ||
    (error as any)?.isTimeout === true;

  if (isTimeoutError) {
    return {
      isNetworkError: true,
      isTimeout: true,
      isServerError: false,
      userMessage: 'Request timed out. The server is taking too long to respond. Please try again.',
      shouldRetry: true,
      retryable: true,
    };
  }

  // Check for network error patterns
  const hasNetworkPattern = NETWORK_ERROR_PATTERNS.some(pattern =>
    errorMessage.toLowerCase().includes(pattern.toLowerCase())
  );

  if (hasNetworkPattern) {
    return {
      isNetworkError: true,
      isTimeout: false,
      isServerError: false,
      userMessage: 'Unable to connect to the server. Please check your internet connection and try again.',
      shouldRetry: true,
      retryable: true,
    };
  }

  // Check for HTTP status codes (if error is a Response object)
  if (error instanceof Response) {
    if (error.status >= 500) {
      return {
        isNetworkError: false,
        isTimeout: false,
        isServerError: true,
        userMessage: 'Server error occurred. Our team has been notified. Please try again later.',
        shouldRetry: true,
        retryable: true,
      };
    }

    if (error.status === 408) {
      return {
        isNetworkError: true,
        isTimeout: true,
        isServerError: false,
        userMessage: 'Request timed out. Please try again.',
        shouldRetry: true,
        retryable: true,
      };
    }
  }

  // Not a network error - return default
  return defaultError;
}

/**
 * Wraps a fetch operation with network error handling
 * @param url - The URL to fetch
 * @param options - Fetch options
 * @param maxRetries - Maximum number of retry attempts (default: 3)
 * @returns The fetch response or throws a network error
 */
export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  maxRetries: number = 3
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // Check for HTTP errors
      if (!response.ok) {
        // Don't retry client errors (4xx) except 408 (timeout)
        if (response.status >= 400 && response.status < 500 && response.status !== 408) {
          return response;
        }

        // Retry server errors (5xx) and 408
        if (attempt < maxRetries - 1) {
          // Exponential backoff: wait longer between retries
          const delay = Math.pow(2, attempt) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }

        return response;
      }

      return response;
    } catch (error) {
      lastError = error;
      const networkError = handleNetworkError(error);

      if (!networkError.retryable) {
        throw error;
      }

      // Retry if this is not the last attempt
      if (attempt < maxRetries - 1) {
        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      // All retries failed, throw the network error
      throw new NetworkErrorExpection(networkError);
    }
  }

  // Should never reach here, but TypeScript needs it
  throw new NetworkErrorExpection(handleNetworkError(lastError));
}

/**
 * Custom error class for network errors
 */
export class NetworkErrorExpection extends Error {
  public readonly networkError: NetworkError;

  constructor(networkError: NetworkError) {
    super(networkError.userMessage);
    this.name = 'NetworkErrorExpection';
    this.networkError = networkError;
  }
}

/**
 * Hook to check online/offline status
 * @returns Object with online status and listener setup
 */
export function useOnlineStatus() {
  if (typeof window === 'undefined') {
    return { isOnline: true };
  }

  return {
    isOnline: navigator.onLine,
  };
}

/**
 * Adds online/offline event listeners
 * @param onOnline - Callback when browser goes online
 * @param onOffline - Callback when browser goes offline
 * @returns Cleanup function to remove listeners
 */
export function addNetworkListeners(
  onOnline: () => void,
  onOffline: () => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}
