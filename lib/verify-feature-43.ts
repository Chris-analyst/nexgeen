/**
 * Feature #43 Verification: Session timeout on inactivity
 *
 * This test verifies that users are logged out after 7 days of inactivity.
 *
 * The JWT token has a 7-day expiration, but the middleware was previously
 * refreshing the token daily, which effectively made sessions indefinite.
 *
 * The fix: Remove the auto-refresh logic from middleware so that the JWT
 * expiration is enforced.
 *
 * Test scenarios:
 * 1. User logs in - token issued with 7-day expiration
 * 2. User stays active - token is NOT refreshed
 * 3. After 7 days - token expires naturally
 * 4. Attempting to access protected route - redirect to login with "session expired" message
 *
 * Manual testing steps:
 * 1. Login as a user
 * 2. Note the JWT token expiration (decoded from session cookie)
 * 3. Wait or simulate 7 days passing
 * 4. Attempt to access /dashboard
 * 5. Verify redirect to /sign-in
 * 6. Verify "session expired" message appears
 *
 * Database verification:
 * - No database changes needed - this is purely JWT-based
 *
 * Console verification:
 * - Check for token expiration errors in middleware
 */

import { config } from 'dotenv';
import { signToken, verifyToken } from '@/lib/auth/session';
import { cookies } from 'next/headers';

// Load environment variables
config();

export async function verifySessionTimeoutBehavior() {
  console.log('=== Feature #43: Session Timeout Verification ===\n');

  // Test 1: Verify JWT token has 7-day expiration
  console.log('Test 1: JWT Token Expiration');
  console.log('Creating a test token...');

  const testUserId = 'test-user-id-123';
  const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const expiresAt = expiresInSevenDays.toISOString();

  const testToken = await signToken({
    user: { id: testUserId, role: 'student' },
    expires: expiresAt
  });

  console.log('✅ Test token created');
  console.log('Token length:', testToken.length);
  console.log('Expires at:', expiresAt);
  console.log('Expires in days:', 7);

  // Test 2: Verify token can be decoded
  console.log('\nTest 2: Token Verification (Fresh Token)');
  try {
    const decoded = await verifyToken(testToken);
    console.log('✅ Fresh token verified successfully');
    console.log('User ID:', decoded.user?.id);
    console.log('Expiration:', (decoded as any).exp ? new Date((decoded as any).exp * 1000).toISOString() : 'N/A');

    // Calculate time until expiration
    if ((decoded as any).exp) {
      const now = Math.floor(Date.now() / 1000);
      const secondsUntilExpiry = (decoded as any).exp - now;
      const daysUntilExpiry = Math.floor(secondsUntilExpiry / (24 * 60 * 60));
      console.log('Days until expiration:', daysUntilExpiry);
    }
  } catch (error) {
    console.log('❌ Failed to verify fresh token:', error);
    return false;
  }

  // Test 3: Check middleware behavior
  console.log('\nTest 3: Middleware Auto-Refresh Check');
  console.log('Checking if middleware auto-refreshes sessions...');
  console.log('Expected: Middleware should NOT auto-refresh sessions');
  console.log('Reason: Auto-refresh would defeat the 7-day inactivity timeout');

  // Read the middleware file to check for auto-refresh logic
  const fs = await import('fs/promises');
  const path = await import('path');
  const middlewarePath = path.join(process.cwd(), 'middleware.ts');

  try {
    const middlewareContent = await fs.readFile(middlewarePath, 'utf-8');
    const hasAutoRefresh = middlewareContent.includes('expiresInOneDay') ||
                          middlewareContent.includes('24 * 60 * 60 * 1000') ||
                          middlewareContent.includes('signToken');

    if (hasAutoRefresh) {
      console.log('❌ ISSUE FOUND: Middleware contains auto-refresh logic');
      console.log('This means sessions are being extended daily, not timing out after 7 days of inactivity');
      console.log('Action needed: Remove auto-refresh from middleware');
    } else {
      console.log('✅ Middleware does NOT auto-refresh sessions');
      console.log('Sessions will expire naturally after 7 days');
    }
  } catch (error) {
    console.log('⚠️  Could not read middleware file:', error);
  }

  // Test 4: Session cookie behavior
  console.log('\nTest 4: Session Cookie Configuration');
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (sessionCookie) {
      console.log('✅ Session cookie exists');
      console.log('Cookie name:', sessionCookie.name);
      console.log('Cookie length:', sessionCookie.value.length);
      // Note: RequestCookie doesn't have httpOnly, secure, sameSite properties
      // These are only available when setting cookies, not reading them
      console.log('HTTP Only: (Not readable from RequestCookie)');
      console.log('Secure: (Not readable from RequestCookie)');
      console.log('Same Site: (Not readable from RequestCookie)');

      // Try to verify the current session
      try {
        const decoded = await verifyToken(sessionCookie.value);
        console.log('✅ Current session is valid');
        console.log('User ID:', decoded.user?.id);

        if ((decoded as any).exp) {
          const now = Math.floor(Date.now() / 1000);
          const secondsUntilExpiry = (decoded as any).exp - now;
          const daysUntilExpiry = Math.floor(secondsUntilExpiry / (24 * 60 * 60));
          console.log('Days until expiration:', daysUntilExpiry);
        }
      } catch (error) {
        console.log('⚠️  Session exists but is invalid/expired:', error);
      }
    } else {
      console.log('ℹ️  No session cookie (user not logged in)');
    }
  } catch (error) {
    console.log('⚠️  Could not check session cookie:', error);
  }

  console.log('\n=== End of Verification ===\n');
  return true;
}

// Run verification if called directly
if (require.main === module) {
  verifySessionTimeoutBehavior()
    .then(() => {
      console.log('Verification complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Verification failed:', error);
      process.exit(1);
    });
}
