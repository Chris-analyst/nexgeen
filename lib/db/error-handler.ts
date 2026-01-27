/**
 * Database Error Handler
 *
 * Provides utilities for detecting and handling database connection errors.
 * Returns user-friendly error messages for different types of database failures.
 *
 * Feature #107: Database connection error handling
 */

export interface DatabaseError {
  isConnectionError: boolean;
  isDatabaseUnavailable: boolean;
  userMessage: string;
  statusCode: number;
  shouldRetry: boolean;
}

/**
 * PostgreSQL error codes that indicate connection/unavailability issues
 * @see https://www.postgresql.org/docs/current/errcodes-appendix.html
 */
const CONNECTION_ERROR_CODES = [
  '08000', // connection_exception
  '08003', // connection_does_not_exist
  '08006', // connection_failure
  '08001', // SQLCLIENT_UNABLE_TO_ESTABLISH_SQLCONNECTION
  '08004', // SQLSERVER_REJECTED_ESTABLISHMENT_OF_SQLCONNECTION
  '08007', // transaction_resolution_unknown
  '57P02', // operator_intervention: database dropped
  '57P03', // database not accessible
  '40001', // serialization_failure (could be connection issue)
  '40P01', // deadlock_detected (could be connection issue)
];

/**
 * Postgres.js connection error patterns
 */
const CONNECTION_ERROR_PATTERNS = [
  'connection',
  'connect',
  'timeout',
  'network',
  'unreachable',
  'refused',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ENOTFOUND',
  'ECONNRESET',
  'socket hang up',
  'terminated',
  'database is not responding',
  'aggregate',
  'connect',
];

/**
 * Detects if an error is a database connection error
 * @param error - The error object from the database query
 * @returns A DatabaseError object with user-friendly information
 */
export function handleDatabaseError(error: unknown): DatabaseError {
  // Default error response
  const defaultError: DatabaseError = {
    isConnectionError: false,
    isDatabaseUnavailable: false,
    userMessage: 'An unexpected error occurred. Please try again later.',
    statusCode: 500,
    shouldRetry: false,
  };

  if (!error) {
    return defaultError;
  }

  // Convert error to string for pattern matching
  const errorString = String(error);
  const errorMessage = error instanceof Error ? error.message : errorString;

  // Check for PostgreSQL error codes
  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>;

    // Check PostgreSQL error code
    if (err.code && typeof err.code === 'string') {
      if (CONNECTION_ERROR_CODES.includes(err.code)) {
        return {
          isConnectionError: true,
          isDatabaseUnavailable: true,
          userMessage: 'Service temporarily unavailable. Our database is currently unreachable. Please try again in a few moments.',
          statusCode: 503,
          shouldRetry: true,
        };
      }
    }

    // Check postgres.js error fields
    if (err.name && typeof err.name === 'string') {
      if (err.name === 'PostgresError' || err.name === 'ConnectionError') {
        return {
          isConnectionError: true,
          isDatabaseUnavailable: true,
          userMessage: 'Service temporarily unavailable. Our database is currently unreachable. Please try again in a few moments.',
          statusCode: 503,
          shouldRetry: true,
        };
      }
    }

    // Handle AggregateError (thrown by postgres.js when connection fails)
    // AggregateError has a `errors` property containing multiple errors
    if (err.errors && Array.isArray(err.errors)) {
      // Check if any of the nested errors are connection errors
      for (const nestedError of err.errors) {
        const nestedDbError = handleDatabaseError(nestedError);
        if (nestedDbError.isConnectionError) {
          return nestedDbError;
        }
      }
    }
  }

  // Check for connection error patterns in error message
  const hasConnectionErrorPattern = CONNECTION_ERROR_PATTERNS.some(pattern =>
    errorMessage.toLowerCase().includes(pattern.toLowerCase())
  );

  if (hasConnectionErrorPattern) {
    return {
      isConnectionError: true,
      isDatabaseUnavailable: true,
      userMessage: 'Service temporarily unavailable. Our database is currently unreachable. Please try again in a few moments.',
      statusCode: 503,
      shouldRetry: true,
    };
  }

  // Not a connection error - return default
  return defaultError;
}

/**
 * Wraps a database operation with error handling
 * @param operation - The database operation to execute
 * @param fallbackValue - The value to return if database is unavailable
 * @returns The result of the operation or the fallback value
 */
export async function withDatabaseErrorHandling<T>(
  operation: () => Promise<T>,
  fallbackValue?: T
): Promise<{ data?: T; error: DatabaseError }> {
  try {
    const data = await operation();
    return { data, error: null as unknown as DatabaseError };
  } catch (error) {
    const dbError = handleDatabaseError(error);
    console.error('Database operation failed:', {
      error,
      isConnectionError: dbError.isConnectionError,
      userMessage: dbError.userMessage,
    });
    return { data: fallbackValue, error: dbError };
  }
}
