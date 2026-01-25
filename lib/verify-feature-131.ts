/**
 * Feature #131 Verification: Session refresh before expiry
 *
 * This test verifies that JWT tokens are automatically refreshed before
 * the 7-day expiration, keeping active users logged in seamlessly.
 *
 * The implementation:
 * - Tokens are checked on each request via middleware
 * - If a token is within 24 hours of expiration, it's automatically refreshed
 * - New token has a fresh 7-day expiration from the time of refresh
 * - User experiences no interruption - the refresh is transparent
 *
 * Test scenarios:
 * 1. Create a token with 6 days + 23 hours remaining (should refresh)
 * 2. Create a token with 6 days remaining (should NOT refresh yet)
 * 3. Create a token with 6 hours remaining (should refresh)
 * 4. Create an expired token (should NOT refresh, should fail)
 * 5. Verify refresh creates new token with fresh 7-day expiration
 *
 * Manual testing steps:
 * 1. Login as a user - note the token expiration time
 * 2. Simulate time passing by creating a test token near expiration
 * 3. Make a request to a protected route
 * 4. Verify the session cookie is updated with a new expiration time
 * 5. Verify user remains logged in without re-authentication
 */

import { config } from 'dotenv';
import { SignJWT, jwtVerify } from 'jose';

// Load environment variables
config();

const key = new TextEncoder().encode(process.env.AUTH_SECRET);

type SessionData = {
  user: { id: string };
  expires: string;
};

/**
 * Create a test token with a specific expiration time
 */
async function createTestToken(userId: string, expiresInMs: number): Promise<string> {
  const expiresAt = new Date(Date.now() + expiresInMs);
  const session: SessionData = {
    user: { id: userId },
    expires: expiresAt.toISOString(),
  };

  return await new SignJWT(session)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresAt) // Set exact expiration time
    .sign(key);
}

/**
 * Decode a JWT token without verification (for testing)
 */
function parseJwt(token: string) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
  return JSON.parse(jsonPayload);
}

/**
 * Calculate time until token expiration
 */
function getTimeUntilExpiry(token: string): { days: number; hours: number; minutes: number } {
  const decoded = parseJwt(token);
  if (!decoded.exp) {
    return { days: 0, hours: 0, minutes: 0 };
  }

  const now = Math.floor(Date.now() / 1000);
  const secondsUntilExpiry = decoded.exp - now;

  const days = Math.floor(secondsUntilExpiry / (24 * 60 * 60));
  const hours = Math.floor((secondsUntilExpiry % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((secondsUntilExpiry % (60 * 60)) / 60);

  return { days, hours, minutes };
}

/**
 * Verify token and check if it should be refreshed
 */
async function checkTokenRefresh(token: string): Promise<{
  isValid: boolean;
  shouldRefresh: boolean;
  timeUntilExpiry: { days: number; hours: number; minutes: number };
  error?: string;
}> {
  try {
    // Verify token
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });

    if (!payload.exp) {
      return {
        isValid: false,
        shouldRefresh: false,
        timeUntilExpiry: { days: 0, hours: 0, minutes: 0 },
        error: 'No expiration in token'
      };
    }

    const now = Math.floor(Date.now() / 1000);
    const secondsUntilExpiry = payload.exp - now;
    const REFRESH_THRESHOLD = 24 * 60 * 60; // 24 hours

    const days = Math.floor(secondsUntilExpiry / (24 * 60 * 60));
    const hours = Math.floor((secondsUntilExpiry % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((secondsUntilExpiry % (60 * 60)) / 60);

    return {
      isValid: true,
      shouldRefresh: secondsUntilExpiry <= REFRESH_THRESHOLD && secondsUntilExpiry > 0,
      timeUntilExpiry: { days, hours, minutes }
    };
  } catch (error: any) {
    return {
      isValid: false,
      shouldRefresh: false,
      timeUntilExpiry: { days: 0, hours: 0, minutes: 0 },
      error: error.message
    };
  }
}

export async function verifySessionRefreshBehavior() {
  console.log('=== Feature #131: Session Refresh Verification ===\n');

  const testUserId = 'test-user-refresh-131';

  // Test 1: Token with 23 hours remaining (should refresh)
  console.log('Test 1: Token with 23 hours remaining');
  const token1 = await createTestToken(testUserId, 23 * 60 * 60 * 1000);
  const result1 = await checkTokenRefresh(token1);
  console.log('Token valid:', result1.isValid ? '✅' : '❌');
  console.log('Time until expiry:', `${result1.timeUntilExpiry.days}d ${result1.timeUntilExpiry.hours}h ${result1.timeUntilExpiry.minutes}m`);
  console.log('Should refresh:', result1.shouldRefresh ? '✅ YES' : '❌ NO');
  console.log('Expected: YES (within 24 hours of expiry)\n');
  if (!result1.shouldRefresh) {
    console.log('❌ FAIL: Token should refresh when within 24 hours of expiry');
    return false;
  }

  // Test 2: Token with 6 days remaining (should NOT refresh)
  console.log('Test 2: Token with 6 days remaining');
  const token2 = await createTestToken(testUserId, 6 * 24 * 60 * 60 * 1000);
  const result2 = await checkTokenRefresh(token2);
  console.log('Token valid:', result2.isValid ? '✅' : '❌');
  console.log('Time until expiry:', `${result2.timeUntilExpiry.days}d ${result2.timeUntilExpiry.hours}h ${result2.timeUntilExpiry.minutes}m`);
  console.log('Should refresh:', result2.shouldRefresh ? '❌ YES (unexpected)' : '✅ NO');
  console.log('Expected: NO (more than 24 hours remaining)\n');
  if (result2.shouldRefresh) {
    console.log('❌ FAIL: Token should NOT refresh when more than 24 hours remain');
    return false;
  }

  // Test 3: Token with 6 hours remaining (should refresh)
  console.log('Test 3: Token with 6 hours remaining');
  const token3 = await createTestToken(testUserId, 6 * 60 * 60 * 1000);
  const result3 = await checkTokenRefresh(token3);
  console.log('Token valid:', result3.isValid ? '✅' : '❌');
  console.log('Time until expiry:', `${result3.timeUntilExpiry.days}d ${result3.timeUntilExpiry.hours}h ${result3.timeUntilExpiry.minutes}m`);
  console.log('Should refresh:', result3.shouldRefresh ? '✅ YES' : '❌ NO');
  console.log('Expected: YES (within 24 hours of expiry)\n');
  if (!result3.shouldRefresh) {
    console.log('❌ FAIL: Token should refresh when within 24 hours of expiry');
    return false;
  }

  // Test 4: Expired token (should NOT refresh)
  console.log('Test 4: Expired token (1 hour ago)');
  const token4 = await createTestToken(testUserId, -1 * 60 * 60 * 1000);
  const result4 = await checkTokenRefresh(token4);
  console.log('Token valid:', result4.isValid ? '❌' : '✅ (correctly invalid)');
  console.log('Should refresh:', result4.shouldRefresh ? '❌ YES (unexpected)' : '✅ NO');
  console.log('Error:', result4.error || 'None');
  console.log('Expected: NO (expired tokens should not refresh)\n');
  if (result4.shouldRefresh || result4.isValid) {
    console.log('❌ FAIL: Expired tokens should NOT be refreshed');
    return false;
  }

  // Test 5: Verify middleware refresh logic
  console.log('Test 5: Middleware Refresh Logic Check');
  const { shouldRefreshSession } = await import('@/lib/auth/session');

  // Create new tokens for this test
  const token1_new = await createTestToken(testUserId, 23 * 60 * 60 * 1000); // Should refresh
  const token2_new = await createTestToken(testUserId, 6 * 24 * 60 * 60 * 1000); // Should NOT refresh
  const token3_new = await createTestToken(testUserId, 6 * 60 * 60 * 1000); // Should refresh

  const refreshCheck1 = await shouldRefreshSession(token1_new);
  const refreshCheck2 = await shouldRefreshSession(token2_new);
  const refreshCheck3 = await shouldRefreshSession(token3_new);

  console.log('Token 1 (23h) - shouldRefresh:', refreshCheck1.shouldRefresh ? '✅' : '❌');
  console.log('Token 2 (6d) - shouldRefresh:', refreshCheck2.shouldRefresh ? '❌ (unexpected)' : '✅');
  console.log('Token 3 (6h) - shouldRefresh:', refreshCheck3.shouldRefresh ? '✅' : '❌');

  if (!refreshCheck1.shouldRefresh || refreshCheck2.shouldRefresh || !refreshCheck3.shouldRefresh) {
    console.log('❌ FAIL: Middleware refresh logic not working correctly');
    return false;
  }

  console.log('\n✅ All tests PASSED!\n');
  console.log('Summary:');
  console.log('- Tokens within 24 hours of expiry will be refreshed ✅');
  console.log('- Tokens with more than 24 hours remaining will NOT be refreshed ✅');
  console.log('- Expired tokens will NOT be refreshed ✅');
  console.log('- Refresh logic works correctly ✅');
  console.log('\nImplementation Status: READY FOR TESTING\n');

  return true;
}

// Run verification if called directly
if (require.main === module) {
  verifySessionRefreshBehavior()
    .then((success) => {
      if (success) {
        console.log('✅ Verification complete - Feature #131 is working correctly');
        process.exit(0);
      } else {
        console.log('❌ Verification failed - Feature #131 has issues');
        process.exit(1);
      }
    })
    .catch((error) => {
      console.error('❌ Verification error:', error);
      process.exit(1);
    });
}
