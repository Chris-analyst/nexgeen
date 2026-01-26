/**
 * Direct test of session refresh mechanism
 * Tests the middleware's token refresh functionality
 */

// Load environment variables
import { config } from 'dotenv';
config({ path: '.env' });

import { shouldRefreshSession, createNewSessionToken } from './lib/auth/session';

const NEAR_EXPIRY_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjp7ImlkIjoiZDA1ZDRlNTctZDFkMy00MGJhLTg3M2ItMzU4MWJiNjQ5YmUyIiwicm9sZSI6InN0dWRlbnQifSwiZXhwaXJlcyI6IjIwMjYtMDEtMjdUMDQ6MDE6MzguNjg0WiIsImlhdCI6MTc2OTQwMzY5OCwiZXhwIjoxNzY5NDg2NDk4fQ.ThG2XlNAb4ScSJnUl_l-0Bdu3KPub3-FcBPPhj-EqhQ';

async function testSessionRefresh() {
  console.log('\n=== Testing Feature #131: Session Refresh Before Expiry ===\n');

  // Step 1: Check if token should be refreshed
  console.log('Step 1: Checking if near-expiry token should be refreshed...');
  const refreshCheck = await shouldRefreshSession(NEAR_EXPIRY_TOKEN);
  console.log('Result:', refreshCheck);

  if (!refreshCheck.shouldRefresh) {
    console.error('❌ FAIL: Token should be refreshed but refreshCheck.shouldRefresh is false');
    return false;
  }

  if (!refreshCheck.userId) {
    console.error('❌ FAIL: userId not found in refresh check');
    return false;
  }

  console.log('✅ PASS: Token correctly identified as needing refresh');
  console.log('   User ID:', refreshCheck.userId);

  // Step 2: Create new token
  console.log('\nStep 2: Creating new session token...');
  const newToken = await createNewSessionToken(refreshCheck.userId);

  if (!newToken) {
    console.error('❌ FAIL: Failed to create new token');
    return false;
  }

  console.log('✅ PASS: New token created successfully');
  console.log('   Token length:', newToken.length);

  // Step 3: Verify new token has extended expiration
  console.log('\nStep 3: Verifying new token expiration...');
  const { verifyToken } = await import('./lib/auth/session');
  const payload = await verifyToken(newToken);

  const expiresAt = new Date(payload.expires);
  const now = new Date();
  const daysUntilExpiry = Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  console.log('   Expires at:', expiresAt.toISOString());
  console.log('   Current time:', now.toISOString());
  console.log('   Days until expiry:', daysUntilExpiry);

  if (daysUntilExpiry < 6 || daysUntilExpiry > 7) {
    console.error('❌ FAIL: New token should expire in approximately 7 days');
    return false;
  }

  console.log('✅ PASS: New token has correct 7-day expiration');

  // Step 4: Verify new token should NOT be refreshed immediately
  console.log('\nStep 4: Verifying new token does not need immediate refresh...');
  const newRefreshCheck = await shouldRefreshSession(newToken);

  if (newRefreshCheck.shouldRefresh) {
    console.error('❌ FAIL: Fresh token should not need refresh');
    return false;
  }

  console.log('✅ PASS: Fresh token correctly does not need refresh');

  return true;
}

// Run test
(async () => {
  try {
    const success = await testSessionRefresh();

    console.log('\n=== Test Results ===');
    if (success) {
      console.log('✅ ALL TESTS PASSED - Feature #131 is working correctly\n');
      process.exit(0);
    } else {
      console.log('❌ TESTS FAILED - Feature #131 regression detected\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ ERROR during test:', error);
    process.exit(1);
  }
})();
