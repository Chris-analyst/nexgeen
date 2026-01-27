'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  handleNetworkError,
  NetworkError,
  addNetworkListeners,
  useOnlineStatus,
} from '@/lib/utils/network-error-handler';

/**
 * Retry Configuration
 */
interface RetryConfig {
  maxRetries?: number;
  retryDelay?: number; // milliseconds
  exponentialBackoff?: boolean;
}

/**
 * API State
 */
interface ApiState<T> {
  data: T | null;
  error: NetworkError | null;
  loading: boolean;
  isRetrying: boolean;
  retryCount: number;
  isOnline: boolean;
}

/**
 * useApiWithRetry Hook
 *
 * Feature #96: Network error handling on API calls
 *
 * A custom hook for making API calls with automatic network error handling,
 * retry logic, and online/offline status tracking.
 *
 * @param fetchFn - Function that fetches data
 * @param config - Retry configuration
 * @returns Object with data, error, loading state, and retry function
 */
export function useApiWithRetry<T>(
  fetchFn: () => Promise<T>,
  config: RetryConfig = {}
) {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    exponentialBackoff = true,
  } = config;

  const [state, setState] = useState<ApiState<T>>({
    data: null,
    error: null,
    loading: false, // Start with loading=false since we don't auto-fetch
    isRetrying: false,
    retryCount: 0,
    isOnline: true,
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Fetch data with retry logic
   */
  const fetchData = useCallback(
    async (attemptNumber: number = 0) => {
      // Cancel any pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller for this request
      abortControllerRef.current = new AbortController();

      try {
        setState(prev => ({
          ...prev,
          loading: true,
          isRetrying: attemptNumber > 0,
          retryCount: attemptNumber,
          error: null,
        }));

        const data = await fetchFn();

        // Success!
        setState({
          data,
          error: null,
          loading: false,
          isRetrying: false,
          retryCount: 0,
          isOnline: true,
        });

        return data;
      } catch (error) {
        const networkError = handleNetworkError(error);

        // Check if we should retry
        if (
          networkError.retryable &&
          attemptNumber < maxRetries - 1 &&
          state.isOnline
        ) {
          // Calculate delay with exponential backoff if enabled
          const delay = exponentialBackoff
            ? retryDelay * Math.pow(2, attemptNumber)
            : retryDelay;

          // Schedule retry
          retryTimeoutRef.current = setTimeout(() => {
            fetchData(attemptNumber + 1);
          }, delay);

          // Update state to show retrying
          setState(prev => ({
            ...prev,
            error: networkError,
            isRetrying: true,
            retryCount: attemptNumber + 1,
          }));

          return null;
        }

        // All retries failed or not retryable
        setState({
          data: null,
          error: networkError,
          loading: false,
          isRetrying: false,
          retryCount: attemptNumber,
          isOnline: navigator.onLine,
        });

        throw error;
      }
    },
    [fetchFn, maxRetries, retryDelay, exponentialBackoff, state.isOnline]
  );

  /**
   * Manual retry function
   */
  const retry = useCallback(() => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }
    fetchData(0);
  }, [fetchData]);

  /**
   * Initial fetch on mount - DISABLED to allow manual triggering
   */
  useEffect(() => {
    // Don't auto-fetch on mount - let the user trigger it manually
    // This is important for testing scenarios where we need to set up
    // the test conditions (like offline mode) before fetching

    // Cleanup function
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []); // Only run on mount

  /**
   * Listen for online/offline events
   */
  useEffect(() => {
    const handleOnline = () => {
      setState(prev => ({ ...prev, isOnline: true }));

      // Auto-retry when coming back online if there was an error
      if (state.error && state.error.isNetworkError) {
        retry();
      }
    };

    const handleOffline = () => {
      setState(prev => ({ ...prev, isOnline: false }));
    };

    const cleanup = addNetworkListeners(handleOnline, handleOffline);

    return cleanup;
  }, [state.error, retry]);

  return {
    data: state.data,
    error: state.error,
    loading: state.loading,
    isRetrying: state.isRetrying,
    retryCount: state.retryCount,
    isOnline: state.isOnline,
    retry,
    refetch: () => fetchData(0),
  };
}

/**
 * Simpler version for basic API calls without complex retry logic
 */
export function useApi<T>(fetchFn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<NetworkError | null>(null);
  const [loading, setLoading] = useState(false); // Start with loading=false

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      try {
        setLoading(true);
        const result = await fetchFn();
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const networkError = handleNetworkError(err);
          setError(networkError);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    // Don't auto-fetch - require manual trigger
    // fetch();

    return () => {
      cancelled = true;
    };
  }, [fetchFn]);

  const refetch = () => {
    let cancelled = false;

    async function fetch() {
      try {
        setLoading(true);
        const result = await fetchFn();
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const networkError = handleNetworkError(err);
          setError(networkError);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetch();
  };

  return { data, error, loading, refetch };
}
