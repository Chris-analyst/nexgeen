/**
 * Test Script: Password Reset Token Expiry (Feature #25)
 *
 * This script tests that password reset tokens expire after 1 hour
 */

import { db } from './lib/db/drizzle';
import { users, passwordResetTokens } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

const TEST_EMAIL = 'test_token_expiry_feature_25@test.com';

async function setupTestUser() {
  console.log('\n=== Step 1: Setup Test User ===');

  // Check if user exists
  const [existingUser] = await db.select()
    .from(users)
    .where(eq(users.email, TEST_EMAIL))
    .limit(1);

  if (existingUser) {
    console.log(`✓ Test user exists: ${TEST_EMAIL}`);
    return existingUser;
  }

  // Create test user
  console.log('✓ Creating new test user...');
  const [newUser] = await db.insert(users)
    .values({
      email: TEST_EMAIL,
      passwordHash: 'dummy_hash_for_testing',
      name: 'Test Token Expiry',
    })
    .returning();

  console.log(`✓ Test user created: ${TEST_EMAIL}`);
  return newUser;
}

async function createExpiredToken(userId: string) {
  console.log('\n=== Step 2: Create Expired Reset Token ===');

  // Generate a token
  const token = randomBytes(32).toString('hex');

  // Set expiration to 2 hours ago (expired)
  const expiresAt = new Date(Date.now() - 2 * 60 * 60 * 1000);

  console.log(`✓ Token: ${token.substring(0, 16)}...`);
  console.log(`✓ Expires At: ${expiresAt.toISOString()} (2 hours ago)`);

  // Delete any existing tokens for this user
  await db.delete(passwordResetTokens)
    .where(eq(passwordResetTokens.userId, userId));

  // Insert expired token
  await db.insert(passwordResetTokens).values({
    token,
    userId,
    expiresAt,
    consumed: false,
  });

  console.log('✓ Expired token created in database');

  return token;
}

async function createValidToken(userId: string) {
  console.log('\n=== Step 2B: Create Valid Reset Token (for comparison) ===');

  // Generate a token
  const token = randomBytes(32).toString('hex');

  // Set expiration to 1 hour in the future (valid)
  const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000);

  console.log(`✓ Token: ${token.substring(0, 16)}...`);
  console.log(`✓ Expires At: ${expiresAt.toISOString()} (1 hour from now)`);

  // Insert valid token
  await db.insert(passwordResetTokens).values({
    token,
    userId,
    expiresAt,
    consumed: false,
  });

  console.log('✓ Valid token created in database');

  return token;
}

async function verifyTokenInDb(token: string) {
  console.log('\n=== Step 3: Verify Token in Database ===');

  const [tokenRecord] = await db.select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.token, token))
    .limit(1);

  if (!tokenRecord) {
    console.log('✗ Token not found in database');
    return null;
  }

  console.log('✓ Token found in database');
  console.log(`  - ID: ${tokenRecord.id}`);
  console.log(`  - Expires At: ${tokenRecord.expiresAt}`);
  console.log(`  - Consumed: ${tokenRecord.consumed}`);
  console.log(`  - Consumed At: ${tokenRecord.consumedAt || 'N/A'}`);

  // Check if expired
  const now = new Date();
  const isExpired = new Date(tokenRecord.expiresAt) < now;
  console.log(`  - Is Expired: ${isExpired}`);

  return tokenRecord;
}

async function cleanupTestData(userId: string) {
  console.log('\n=== Cleanup: Remove Test Data ===');

  // Delete all tokens for this user
  await db.delete(passwordResetTokens)
    .where(eq(passwordResetTokens.userId, userId));
  console.log('✓ Test tokens deleted');

  // Optionally delete the user
  // await db.delete(users).where(eq(users.id, userId));
  // console.log('✓ Test user deleted');
}

async function main() {
  console.log('=================================================');
  console.log('PASSWORD RESET TOKEN EXPIRY TEST (Feature #25)');
  console.log('=================================================');

  try {
    // Setup
    const user = await setupTestUser();

    // Test 1: Expired token
    console.log('\n\n=================================================');
    console.log('TEST 1: Expired Token');
    console.log('=================================================');
    const expiredToken = await createExpiredToken(user.id);
    await verifyTokenInDb(expiredToken);

    console.log('\n=== Testing Expired Token via API ===');
    console.log(`Use this link in browser to test:`);
    console.log(`http://localhost:3000/auth/reset-password/confirm?token=${expiredToken}`);
    console.log('\nExpected: "Invalid or expired reset link" error');

    // Test 2: Valid token (for comparison)
    console.log('\n\n=================================================');
    console.log('TEST 2: Valid Token (for comparison)');
    console.log('=================================================');
    const validToken = await createValidToken(user.id);
    await verifyTokenInDb(validToken);

    console.log('\n=== Testing Valid Token via API ===');
    console.log(`Use this link in browser to test:`);
    console.log(`http://localhost:3000/auth/reset-password/confirm?token=${validToken}`);
    console.log('\nExpected: Should work (password reset form loads)');

    console.log('\n\n=================================================');
    console.log('TEST COMPLETE');
    console.log('=================================================');
    console.log('\nSUMMARY:');
    console.log('1. Expired token created (expires 2 hours ago)');
    console.log('2. Valid token created (expires 1 hour from now)');
    console.log('3. Use the URLs above to test in browser');
    console.log('\nNote: Database will retain test data for manual verification');
    console.log('Run cleanup manually if needed');

  } catch (error) {
    console.error('\n✗ Test failed:', error);
    throw error;
  }
}

main()
  .then(() => {
    console.log('\n✓ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Script failed:', error);
    process.exit(1);
  });
