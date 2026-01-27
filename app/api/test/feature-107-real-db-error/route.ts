import { NextResponse } from 'next/server';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { handleDatabaseError } from '@/lib/db/error-handler';

/**
 * Test endpoint for Feature #107: Real database connection error
 *
 * This endpoint attempts to connect to an invalid database to test
 * real connection error handling.
 */
export async function GET() {
  try {
    // Try to connect to an invalid database
    const invalidClient = postgres('postgresql://invalid:invalid@localhost:9999/invalid_db', {
      connect_timeout: 2,
      max: 1,
    });
    const invalidDb = drizzle(invalidClient);

    // This will throw a connection error
    await invalidDb.execute('SELECT 1');

    return NextResponse.json({
      success: false,
      message: 'Should have thrown an error',
    });
  } catch (error) {
    const dbError = handleDatabaseError(error);

    return NextResponse.json({
      success: dbError.isConnectionError && dbError.statusCode === 503,
      error: {
        isConnectionError: dbError.isConnectionError,
        isDatabaseUnavailable: dbError.isDatabaseUnavailable,
        userMessage: dbError.userMessage,
        statusCode: dbError.statusCode,
        shouldRetry: dbError.shouldRetry,
        originalError: String(error),
      },
    });
  }
}
