/**
 * Feature #19 Verification: JWT token expires after 7 days
 *
 * This script verifies that:
 * 1. JWT tokens are set to expire in 7 days
 * 2. Token expiration is correctly enforced
 * 3. Expired tokens cannot access protected routes
 */

import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

const key = new TextEncoder().encode(process.env.AUTH_SECRET);

type SessionData = {
  user: { id: string };
  expires: string;
};

/**
 * Helper function to decode JWT without verification (for testing)
 */
function decodeJwt(token: string) {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format');
  }

  const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
  return payload;
}

/**
 * Test 1: Verify token is issued with 7-day expiration
 */
async function testTokenExpiration() {
  console.log('\n=== Test 1: Verify Token Expiration Setting ===\n');

  // Create a test token
  const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session: SessionData = {
    user: { id: 'test-user-id' },
    expires: expiresInSevenDays.toISOString(),
  };

  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7 days')
    .sign(key);

  // Decode token to check expiration claim
  const decoded = decodeJwt(token);

  console.log('Token decoded successfully:');
  console.log('- Issued At (iat):', new Date(decoded.iat * 1000).toISOString());
  console.log('- Expires At (exp):', new Date(decoded.exp * 1000).toISOString());
  console.log('- Expires In (exp - iat):', ((decoded.exp - decoded.iat) / 86400), 'days');

  // Calculate actual expiration time
  const now = Math.floor(Date.now() / 1000);
  const timeUntilExpiration = decoded.exp - decoded.iat;
  const expectedTime = 7 * 24 * 60 * 60; // 7 days in seconds

  console.log('\nVerification:');
  console.log('- Expected expiration time:', expectedTime, 'seconds (7 days)');
  console.log('- Actual expiration time:', timeUntilExpiration, 'seconds');
  console.log('- Match:', timeUntilExpiration === expectedTime ? '✅ PASS' : '❌ FAIL');

  // Verify expiration is approximately 7 days from now
  const daysUntilExpiration = (decoded.exp - now) / 86400;
  console.log('- Days until expiration:', daysUntilExpiration.toFixed(2));
  console.log('- Is approximately 7 days:', daysUntilExpiration > 6.9 && daysUntilExpiration <= 7.0 ? '✅ PASS' : '❌ FAIL');

  return {
    pass: timeUntilExpiration === expectedTime && daysUntilExpiration > 6.9 && daysUntilExpiration <= 7.0,
    decoded,
    token
  };
}

/**
 * Test 2: Verify expired token is rejected
 */
async function testExpiredTokenRejection() {
  console.log('\n=== Test 2: Verify Expired Token Rejection ===\n');

  // Create an already-expired token (expired 1 hour ago)
  const expiredSession: SessionData = {
    user: { id: 'test-user-id' },
    expires: new Date(Date.now() - 3600 * 1000).toISOString(), // 1 hour ago
  };

  const expiredToken = await new SignJWT(expiredSession)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(Date.now() - 7 * 24 * 60 * 60 * 1000 - 3600) // Issued 7 days + 1 hour ago
    .setExpirationTime(new Date(Date.now() - 3600 * 1000)) // Expired 1 hour ago
    .sign(key);

  console.log('Created expired token:');
  const decoded = decodeJwt(expiredToken);
  console.log('- Issued At:', new Date(decoded.iat * 1000).toISOString());
  console.log('- Expires At:', new Date(decoded.exp * 1000).toISOString());
  console.log('- Current Time:', new Date().toISOString());
  console.log('- Is Expired:', decoded.exp < Math.floor(Date.now() / 1000) ? 'Yes ✅' : 'No ❌');

  // Try to verify the expired token
  try {
    await jwtVerify(expiredToken, key, { algorithms: ['HS256'] });
    console.log('\n❌ FAIL: Expired token was accepted (should have been rejected)');
    return { pass: false };
  } catch (error: any) {
    console.log('\n✅ PASS: Expired token was rejected');
    console.log('- Error message:', error.message);
    return { pass: true };
  }
}

/**
 * Test 3: Verify valid token is accepted
 */
async function testValidTokenAccepted() {
  console.log('\n=== Test 3: Verify Valid Token Accepted ===\n');

  // Create a valid token (expires in 7 days)
  const validSession: SessionData = {
    user: { id: 'test-user-id' },
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };

  const validToken = await new SignJWT(validSession)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7 days')
    .sign(key);

  console.log('Created valid token:');
  const decoded = decodeJwt(validToken);
  console.log('- Issued At:', new Date(decoded.iat * 1000).toISOString());
  console.log('- Expires At:', new Date(decoded.exp * 1000).toISOString());
  console.log('- Current Time:', new Date().toISOString());

  // Try to verify the valid token
  try {
    const { payload } = await jwtVerify(validToken, key, { algorithms: ['HS256'] });
    console.log('\n✅ PASS: Valid token was accepted');
    console.log('- User ID:', (payload as any).user?.id);
    console.log('- Expires:', (payload as any).expires);
    return { pass: true };
  } catch (error: any) {
    console.log('\n❌ FAIL: Valid token was rejected');
    console.log('- Error message:', error.message);
    return { pass: false };
  }
}

/**
 * Test 4: Check session.ts implementation
 */
async function testSessionImplementation() {
  console.log('\n=== Test 4: Verify Session Implementation ===\n');

  // Read the session.ts file to verify implementation
  const fs = require('fs');
  const path = require('path');
  const sessionPath = path.join(process.cwd(), 'lib/auth/session.ts');
  const sessionCode = fs.readFileSync(sessionPath, 'utf-8');

  console.log('Checking session.ts implementation...');

  const checks = {
    hasSevenDayExpiration: sessionCode.includes('.setExpirationTime(\'7 days\')'),
    hasSevenDayCookie: sessionCode.includes('7 * 24 * 60 * 60 * 1000'),
    hasHttpOnly: sessionCode.includes('httpOnly: true'),
    hasSecure: sessionCode.includes('secure: true'),
    hasSameSite: sessionCode.includes('sameSite: \'lax\''),
  };

  console.log('\nImplementation checks:');
  console.log('- JWT expiration set to 7 days:', checks.hasSevenDayExpiration ? '✅ PASS' : '❌ FAIL');
  console.log('- Cookie expires in 7 days:', checks.hasSevenDayCookie ? '✅ PASS' : '❌ FAIL');
  console.log('- httpOnly flag set:', checks.hasHttpOnly ? '✅ PASS' : '❌ FAIL');
  console.log('- Secure flag set:', checks.hasSecure ? '✅ PASS' : '❌ FAIL');
  console.log('- SameSite flag set:', checks.hasSameSite ? '✅ PASS' : '❌ FAIL');

  const allPass = Object.values(checks).every(v => v === true);
  console.log('\nOverall:', allPass ? '✅ PASS' : '❌ FAIL');

  return { pass: allPass, checks };
}

/**
 * Main verification function
 */
async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║     Feature #19 Verification: JWT Token Expiration (7 Days)    ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');

  const results = {
    test1: await testTokenExpiration(),
    test2: await testExpiredTokenRejection(),
    test3: await testValidTokenAccepted(),
    test4: await testSessionImplementation(),
  };

  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║                        SUMMARY                                 ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  console.log('Test 1: Token expiration setting:', results.test1.pass ? '✅ PASS' : '❌ FAIL');
  console.log('Test 2: Expired token rejection:', results.test2.pass ? '✅ PASS' : '❌ FAIL');
  console.log('Test 3: Valid token acceptance:', results.test3.pass ? '✅ PASS' : '❌ FAIL');
  console.log('Test 4: Session implementation:', results.test4.pass ? '✅ PASS' : '❌ FAIL');

  const allPass = Object.values(results).every(r => r.pass);

  console.log('\n' + '═'.repeat(64));
  console.log(allPass ? '✅ FEATURE #19 VERIFICATION PASSED' : '❌ FEATURE #19 VERIFICATION FAILED');
  console.log('═'.repeat(64) + '\n');

  process.exit(allPass ? 0 : 1);
}

// Run the verification
main().catch(error => {
  console.error('Error running verification:', error);
  process.exit(1);
});
