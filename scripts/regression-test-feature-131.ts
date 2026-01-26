/**
 * REGRESSION TEST FOR FEATURE #131: Session Refresh Before Expiry
 *
 * This test verifies that JWT tokens are automatically refreshed
 * when they are within 24 hours of expiration.
 *
 * Test Strategy:
 * 1. Create a test user
 * 2. Login to get a fresh token
 * 3. Use browser automation to test session refresh
 * 4. Verify the token refreshes correctly
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { signToken, verifyToken } from './lib/auth/session';

interface TestUser {
  id: string;
  email: string;
  password: string;
  role: string;
  token?: string;
}

async function setupTestUser(): Promise<TestUser> {
  console.log('\n=== Setting up test user for Feature #131 regression test ===');

  // Generate proper UUID
  const { randomUUID } = await import('crypto');
  const testUser: TestUser = {
    id: randomUUID(),
    email: `regression-131-${Date.now()}@example.com`,
    password: 'TestPassword123!',
    role: 'student'
  };

  // Check if user exists, delete if so
  const [existing] = await db.select().from(users).where(eq(users.email, testUser.email)).limit(1);
  if (existing) {
    console.log('Deleting existing test user...');
    await db.delete(users).where(eq(users.email, testUser.email));
  }

  // Create new user
  const { hashPassword } = await import('./lib/auth/session');
  const hashedPassword = await hashPassword(testUser.password);

  await db.insert(users).values({
    id: testUser.id,
    email: testUser.email,
    passwordHash: hashedPassword,
    role: testUser.role as 'student' | 'admin' | 'public',
    createdAt: new Date(),
    updatedAt: new Date()
  });

  console.log('✓ Test user created:', testUser.email);
  return testUser;
}

async function createNearExpiryToken(userId: string, userRole: string): Promise<string> {
  console.log('\n=== Creating near-expiry token (within 24 hours) ===');

  const { SignJWT } = await import('jose');
  const key = new TextEncoder().encode(process.env.AUTH_SECRET);

  // Create token that expires in 23 hours (within refresh threshold)
  const expiresAt = new Date(Date.now() + 23 * 60 * 60 * 1000); // 23 hours from now
  const exp = Math.floor(expiresAt.getTime() / 1000);
  const iat = Math.floor(Date.now() / 1000);

  console.log(`Token will expire at: ${expiresAt.toISOString()}`);
  console.log(`Current time: ${new Date().toISOString()}`);
  console.log(`Time until expiry: 23 hours`);

  const token = await new SignJWT({
    user: { id: userId, role: userRole },
    expires: expiresAt.toISOString()
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(key);

  console.log('✓ Near-expiry token created');
  return token;
}

async function cleanupTestUser(email: string) {
  console.log('\n=== Cleaning up test user ===');
  try {
    await db.delete(users).where(eq(users.email, email));
    console.log('✓ Test user deleted');
  } catch (error) {
    console.log('✗ Error deleting test user:', error);
  }
}

// Main execution
(async () => {
  const testUser = await setupTestUser();

  try {
    // Create a token that will expire in 23 hours (within refresh threshold)
    const nearExpiryToken = await createNearExpiryToken(testUser.id, testUser.role);

    // Verify the token
    const payload = await verifyToken(nearExpiryToken);
    console.log('\n=== Token payload verified ===');
    console.log('User ID:', payload.user.id);
    console.log('Role:', payload.user.role);
    console.log('Expires:', payload.expires);

    // Output token for browser automation
    console.log('\n=== Test Data for Browser Automation ===');
    console.log('TEST_USER_EMAIL:', testUser.email);
    console.log('TEST_USER_PASSWORD:', testUser.password);
    console.log('NEAR_EXPIRY_TOKEN:', nearExpiryToken);
    console.log('\nUse these values in browser automation to test session refresh');

  } catch (error) {
    console.error('Error during test:', error);
    await cleanupTestUser(testUser.email);
    process.exit(1);
  }
})();
