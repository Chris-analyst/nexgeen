/**
 * Manual Test for Feature #131: Session Refresh Before Expiry
 *
 * This script helps verify that sessions are automatically refreshed.
 *
 * IMPORTANT: Since we can't actually wait 6 days for a token to near expiry,
 * we need to test this by:
 *
 * 1. Login and get initial token
 * 2. Decode the token to see expiration time
 * 3. Manually create a test token that's near expiration
 * 4. Set it as a cookie and make a request
 * 5. Verify the cookie is updated with a new expiration time
 *
 * Or use the browser automation test below which creates a near-expiry token
 * and verifies the refresh happens transparently.
 */

import { SignJWT } from 'jose';
import { config } from 'dotenv';

config();

const key = new TextEncoder().encode(process.env.AUTH_SECRET || 'your-secret-key-min-32-chars-long');

type SessionData = {
  user: { id: string };
  expires: string;
};

/**
 * Create a test token that's within the refresh window (23 hours old)
 */
export async function createNearExpiryToken(userId: string): Promise<string> {
  // Create token that will expire in 1 hour (issued 6 days ago)
  const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
  const oneHourFromNow = new Date(Date.now() + 1 * 60 * 60 * 1000);

  const session: SessionData = {
    user: { id: userId },
    expires: oneHourFromNow.toISOString(),
  };

  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(sixDaysAgo)
    .setExpirationTime(oneHourFromNow)
    .sign(key);

  return token;
}

/**
 * Parse JWT to get expiration time
 */
export function parseJwt(token: string) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
  return JSON.parse(jsonPayload);
}

/**
 * Get time until token expiration
 */
export function getTimeUntilExpiry(token: string): string {
  const decoded = parseJwt(token);
  if (!decoded.exp) return 'Unknown';

  const now = Math.floor(Date.now() / 1000);
  const secondsUntilExpiry = decoded.exp - now;

  const days = Math.floor(secondsUntilExpiry / (24 * 60 * 60));
  const hours = Math.floor((secondsUntilExpiry % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((secondsUntilExpiry % (60 * 60)) / 60);

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

// Example usage
async function main() {
  const testUserId = '5965d428-7f9f-4915-82be-c2e9832097ea'; // testuser11@nexgeen.test

  console.log('Creating a near-expiry token for testing...');
  const token = await createNearExpiryToken(testUserId);

  console.log('\nToken created:');
  console.log('Token length:', token.length);
  console.log('Time until expiry:', getTimeUntilExpiry(token));

  const decoded = parseJwt(token);
  console.log('Issued at:', new Date((decoded.iat as number) * 1000).toISOString());
  console.log('Expires at:', new Date((decoded.exp as number) * 1000).toISOString());

  console.log('\nThis token should trigger automatic refresh when used in the app.');
  console.log('\nTo test manually:');
  console.log('1. Use browser devtools to set this token as the "session" cookie');
  console.log('2. Navigate to /dashboard');
  console.log('3. Check the "session" cookie - it should be updated with a new expiration');
  console.log('\nOr use the browser automation test in FEATURE_131_VERIFICATION.md');
}

if (require.main === module) {
  main().catch(console.error);
}
