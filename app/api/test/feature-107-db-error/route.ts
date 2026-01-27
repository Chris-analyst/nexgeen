import { NextResponse } from 'next/server';
import { handleDatabaseError } from '@/lib/db/error-handler';

/**
 * Test endpoint for Feature #107: Database connection error handling
 *
 * This endpoint simulates a database connection error to verify
 * that the error handling works correctly.
 */
export async function GET() {
  // Simulate a connection error
  const simulatedError = new Error('ECONNREFUSED: Connection refused to database server');

  const dbError = handleDatabaseError(simulatedError);

  return NextResponse.json({
    success: dbError.isConnectionError,
    error: {
      isConnectionError: dbError.isConnectionError,
      isDatabaseUnavailable: dbError.isDatabaseUnavailable,
      userMessage: dbError.userMessage,
      statusCode: dbError.statusCode,
      shouldRetry: dbError.shouldRetry,
    },
  });
}
