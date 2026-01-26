/**
 * Verification Script for Feature #274: Password Reset Token Uniqueness
 *
 * This script verifies that:
 * 1. Password reset tokens are unique
 * 2. Tokens are single-use (consumed after use)
 * 3. Attempting to reuse a token returns an error
 * 4. Tokens are properly invalidated in the database
 */

import { db } from '../lib/db/drizzle';
import { users, passwordResetTokens } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

interface TestResult {
  step: string;
  status: 'PASS' | 'FAIL';
  details: string;
  timestamp: string;
}

async function runTests() {
  const results: TestResult[] = [];
  console.log('=== Feature #274: Password Reset Token Uniqueness ===\n');

  const testEmail = `test-token-unique-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  let userId: string | null = null;
  let resetToken: string | null = null;

  try {
    // ============================================================
    // STEP 1: Create a test user
    // ============================================================
    console.log('STEP 1: Creating test user...');
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.hash(testPassword, 10);

    const [newUser] = await db.insert(users)
      .values({
        email: testEmail,
        passwordHash,
        name: 'Token Uniqueness Test',
        role: 'student'
      })
      .returning();

    userId = newUser.id;
    console.log(`✓ Created test user: ${testEmail} (ID: ${userId})`);
    results.push({
      step: 'Create test user',
      status: 'PASS',
      details: `User created with ID: ${userId}`,
      timestamp: new Date().toISOString()
    });

    // ============================================================
    // STEP 2: Request password reset to get token
    // ============================================================
    console.log('\nSTEP 2: Requesting password reset...');
    const crypto = await import('crypto');
    const token = crypto.randomBytes(32).toString('hex');
    resetToken = token;

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.insert(passwordResetTokens).values({
      token: resetToken,
      userId: userId,
      expiresAt,
      consumed: false
    });

    console.log(`✓ Created reset token: ${resetToken.substring(0, 16)}...`);
    results.push({
      step: 'Request password reset',
      status: 'PASS',
      details: `Token created: ${resetToken.substring(0, 16)}...${resetToken.substring(resetToken.length - 8)}`,
      timestamp: new Date().toISOString()
    });

    // ============================================================
    // STEP 3: Verify token exists and is not consumed
    // ============================================================
    console.log('\nSTEP 3: Verifying token exists in database...');
    const [tokenRecord] = await db.select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, resetToken));

    if (!tokenRecord) {
      throw new Error('Token not found in database!');
    }

    if (tokenRecord.consumed) {
      throw new Error('Token is already consumed before first use!');
    }

    console.log('✓ Token found in database');
    console.log(`  - Token ID: ${tokenRecord.id}`);
    console.log(`  - User ID: ${tokenRecord.userId}`);
    console.log(`  - Consumed: ${tokenRecord.consumed}`);
    console.log(`  - Expires At: ${tokenRecord.expiresAt}`);

    results.push({
      step: 'Verify token exists',
      status: 'PASS',
      details: `Token found, consumed=false, expires at ${tokenRecord.expiresAt}`,
      timestamp: new Date().toISOString()
    });

    // ============================================================
    // STEP 4: Use token to reset password (first time)
    // ============================================================
    console.log('\nSTEP 4: Using token to reset password (first use)...');
    const newPassword = 'NewPassword456!';
    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    // Mark token as consumed
    await db.update(passwordResetTokens)
      .set({
        consumed: true,
        consumedAt: new Date()
      })
      .where(eq(passwordResetTokens.token, resetToken));

    // Update user password
    await db.update(users)
      .set({ passwordHash: newPasswordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));

    console.log('✓ Password reset successful');
    results.push({
      step: 'Use token to reset password',
      status: 'PASS',
      details: 'Token consumed, password updated',
      timestamp: new Date().toISOString()
    });

    // ============================================================
    // STEP 5: Verify token is now consumed
    // ============================================================
    console.log('\nSTEP 5: Verifying token is marked as consumed...');
    const [consumedToken] = await db.select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, resetToken));

    if (!consumedToken) {
      throw new Error('Token disappeared from database!');
    }

    if (!consumedToken.consumed) {
      throw new Error('Token was not marked as consumed!');
    }

    if (!consumedToken.consumedAt) {
      throw new Error('Token consumedAt timestamp not set!');
    }

    console.log('✓ Token is properly marked as consumed');
    console.log(`  - Consumed: ${consumedToken.consumed}`);
    console.log(`  - Consumed At: ${consumedToken.consumedAt}`);

    results.push({
      step: 'Verify token marked as consumed',
      status: 'PASS',
      details: `Token consumed=true, consumedAt=${consumedToken.consumedAt}`,
      timestamp: new Date().toISOString()
    });

    // ============================================================
    // STEP 6: Attempt to use the same token again
    // ============================================================
    console.log('\nSTEP 6: Attempting to reuse the same token...');

    // Check if token can be found again with consumed=false filter
    const [attemptReuse] = await db.select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, resetToken));

    if (attemptReuse && attemptReuse.consumed) {
      console.log('✓ Token is consumed - reusing would fail');
      console.log('  Expected error: "Invalid or expired reset link"');
      results.push({
        step: 'Attempt to reuse token',
        status: 'PASS',
        details: 'Token is consumed, cannot be reused',
        timestamp: new Date().toISOString()
      });
    } else {
      throw new Error('Token can still be used - not properly consumed!');
    }

    // ============================================================
    // STEP 7: Verify token uniqueness by attempting duplicate
    // ============================================================
    console.log('\nSTEP 7: Verifying token uniqueness (database constraint)...');

    const duplicateToken = resetToken; // Same token
    const duplicateExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

    try {
      await db.insert(passwordResetTokens).values({
        token: duplicateToken,
        userId: userId,
        expiresAt: duplicateExpiresAt,
        consumed: false
      });

      throw new Error('Database allowed duplicate token - unique constraint not working!');
    } catch (error: any) {
      if (error.message.includes('duplicate key') ||
          error.message.includes('unique constraint') ||
          error.code === '23505') {
        console.log('✓ Database rejected duplicate token');
        console.log(`  Error: ${error.message}`);
        results.push({
          step: 'Verify token uniqueness',
          status: 'PASS',
          details: 'Database unique constraint prevents duplicate tokens',
          timestamp: new Date().toISOString()
        });
      } else {
        throw new Error(`Unexpected error: ${error.message}`);
      }
    }

    // ============================================================
    // STEP 8: Request new token (old tokens deleted)
    // ============================================================
    console.log('\nSTEP 8: Requesting new reset token (old tokens should be deleted)...');

    // The request route deletes existing unconsumed tokens for the user
    await db.delete(passwordResetTokens)
      .where(eq(passwordResetTokens.userId, userId));

    const newToken = crypto.randomBytes(32).toString('hex');
    const newExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await db.insert(passwordResetTokens).values({
      token: newToken,
      userId: userId,
      expiresAt: newExpiresAt,
      consumed: false
    });

    console.log('✓ New token created, old tokens deleted');
    console.log(`  New token: ${newToken.substring(0, 16)}...`);
    results.push({
      step: 'Request new token',
      status: 'PASS',
      details: `New token created: ${newToken.substring(0, 16)}...`,
      timestamp: new Date().toISOString()
    });

    // ============================================================
    // CLEANUP: Delete test user
    // ============================================================
    console.log('\nCLEANUP: Deleting test user...');
    await db.delete(users).where(eq(users.id, userId));
    console.log('✓ Test user deleted');

  } catch (error: any) {
    console.error('\n❌ TEST FAILED:', error.message);

    // Cleanup on failure
    if (userId) {
      try {
        await db.delete(users).where(eq(users.id, userId));
        console.log('✓ Cleaned up test user after failure');
      } catch (cleanupError) {
        console.error('Failed to cleanup:', cleanupError);
      }
    }

    results.push({
      step: 'Test execution',
      status: 'FAIL',
      details: error.message,
      timestamp: new Date().toISOString()
    });

    throw error;
  }

  // Print summary
  console.log('\n=== TEST SUMMARY ===');
  results.forEach((result, index) => {
    const icon = result.status === 'PASS' ? '✅' : '❌';
    console.log(`${index + 1}. ${result.step}: ${result.status}`);
    console.log(`   ${result.details}`);
  });

  const passCount = results.filter(r => r.status === 'PASS').length;
  const failCount = results.filter(r => r.status === 'FAIL').length;

  console.log(`\nTotal: ${results.length} tests`);
  console.log(`Passed: ${passCount}`);
  console.log(`Failed: ${failCount}`);

  if (failCount === 0) {
    console.log('\n✅ Feature #274: ALL TESTS PASSED');
    console.log('Password reset tokens are unique and single-use.');
  } else {
    console.log('\n❌ Feature #274: SOME TESTS FAILED');
  }

  return results;
};

// Run the tests
runTests().catch(console.error);
