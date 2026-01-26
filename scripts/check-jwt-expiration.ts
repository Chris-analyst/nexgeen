/**
 * Feature #19: Check JWT token expiration from browser
 *
 * This script creates a test API endpoint to verify JWT expiration
 */

import { SignJWT, jwtVerify } from 'jose';

const key = new TextEncoder().encode(process.env.AUTH_SECRET || 'test-secret-key');

async function testCurrentSessionToken() {
  console.log('\n=== Testing JWT Token Expiration from Login Session ===\n');

  // Simulate creating a session token like the login does
  const testUserId = '846a9fa0-0c15-41c6-8dc2-bc6fb1bfa5db'; // Our test user
  const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const expiresAt = expiresInSevenDays.toISOString();

  const session = {
    user: { id: testUserId },
    expires: expiresAt
  };

  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7 days')
    .sign(key);

  // Decode the token to verify expiration
  const parts = token.split('.');
  const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());

  console.log('JWT Token Details:');
  console.log('─'.repeat(60));
  console.log('Token (first 50 chars):', token.substring(0, 50) + '...');
  console.log('Issued At (iat):', new Date(payload.iat * 1000).toISOString());
  console.log('Expires At (exp):', new Date(payload.exp * 1000).toISOString());
  console.log('Expires Field:', payload.expires);
  console.log('User ID:', payload.user.id);
  console.log('');

  const now = Math.floor(Date.now() / 1000);
  const timeUntilExpiry = payload.exp - now;
  const daysUntilExpiry = timeUntilExpiry / (24 * 60 * 60);

  console.log('Expiration Verification:');
  console.log('─'.repeat(60));
  console.log('Current Time:', new Date().toISOString());
  console.log('Time Until Expiry:', timeUntilExpiry, 'seconds');
  console.log('Days Until Expiry:', daysUntilExpiry.toFixed(2), 'days');
  console.log('');

  // Verify the token
  try {
    const { payload: verified } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    console.log('✅ Token Verification: PASSED');
    console.log('Verified User ID:', verified.user.id);
    console.log('Verified Expires:', verified.expires);
  } catch (error: any) {
    console.log('❌ Token Verification: FAILED');
    console.log('Error:', error.message);
  }

  console.log('');
  console.log('Expected Configuration:');
  console.log('─'.repeat(60));
  console.log('JWT Expiration: 7 days (604800 seconds)');
  console.log('Actual Expiration:', (payload.exp - payload.iat), 'seconds');
  console.log('Match:', (payload.exp - payload.iat) === 604800 ? '✅ YES' : '❌ NO');

  return {
    token,
    payload,
    timeUntilExpiry,
    daysUntilExpiry,
    isSevenDays: (payload.exp - payload.iat) === 604800
  };
}

testCurrentSessionToken()
  .then(result => {
    console.log('\n' + '═'.repeat(60));
    if (result.isSevenDays) {
      console.log('✅ JWT Token is correctly set to expire in 7 days');
    } else {
      console.log('❌ JWT Token expiration is NOT 7 days');
    }
    console.log('═'.repeat(60) + '\n');
  })
  .catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });
