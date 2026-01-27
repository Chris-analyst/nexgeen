/**
 * Test script for Feature #107: Database connection error handling
 *
 * This script simulates a database connection error by temporarily
 * modifying the POSTGRES_URL environment variable.
 */

import { postgres } from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { handleDatabaseError } from './lib/db/error-handler';

async function testDatabaseErrorHandling() {
  console.log('=== Feature #107: Database Connection Error Handling Test ===\n');

  // Test 1: Test with invalid connection string
  console.log('Test 1: Invalid connection string');
  const invalidClient = postgres('postgresql://invalid:invalid@localhost:9999/invalid_db');
  const invalidDb = drizzle(invalidClient);

  try {
    await invalidDb.execute('SELECT 1');
    console.log('❌ FAILED: Should have thrown an error');
  } catch (error) {
    const dbError = handleDatabaseError(error);
    console.log('✅ Error detected:');
    console.log('  - isConnectionError:', dbError.isConnectionError);
    console.log('  - isDatabaseUnavailable:', dbError.isDatabaseUnavailable);
    console.log('  - userMessage:', dbError.userMessage);
    console.log('  - statusCode:', dbError.statusCode);
    console.log('  - shouldRetry:', dbError.shouldRetry);

    if (dbError.isConnectionError && dbError.statusCode === 503) {
      console.log('✅ PASSED: Connection error correctly detected\n');
    } else {
      console.log('❌ FAILED: Connection error not properly detected\n');
    }
  }

  // Test 2: Test with PostgreSQL error code
  console.log('Test 2: PostgreSQL error code detection');
  const pgError = {
    code: '08006',
    message: 'connection failure',
  };

  const dbError2 = handleDatabaseError(pgError);
  console.log('✅ Error detected:');
  console.log('  - isConnectionError:', dbError2.isConnectionError);
  console.log('  - userMessage:', dbError2.userMessage);
  console.log('  - statusCode:', dbError2.statusCode);

  if (dbError2.isConnectionError && dbError2.statusCode === 503) {
    console.log('✅ PASSED: PostgreSQL error code correctly detected\n');
  } else {
    console.log('❌ FAILED: PostgreSQL error code not properly detected\n');
  }

  // Test 3: Test with generic error (not a connection error)
  console.log('Test 3: Generic error handling');
  const genericError = new Error('Some other error');
  const dbError3 = handleDatabaseError(genericError);
  console.log('✅ Error detected:');
  console.log('  - isConnectionError:', dbError3.isConnectionError);
  console.log('  - userMessage:', dbError3.userMessage);

  if (!dbError3.isConnectionError) {
    console.log('✅ PASSED: Generic error correctly identified as non-connection error\n');
  } else {
    console.log('❌ FAILED: Generic error incorrectly classified as connection error\n');
  }

  console.log('=== All Tests Complete ===');
  process.exit(0);
}

testDatabaseErrorHandling().catch((error) => {
  console.error('Test script error:', error);
  process.exit(1);
});
