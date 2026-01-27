import { db } from './lib/db/drizzle';
import { users, passwordResetTokens } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

async function testPasswordResetTokenExpiryManual() {
  console.log('========================================');
  console.log('FEATURE #25: Password Reset Token Expiry');
  console.log('MANUAL UI TEST PREPARATION');
  console.log('========================================\n');

  const testEmail = `test-manual-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  try {
    // Step 1: Create test user
    console.log('Step 1: Creating test user...');
    const [user] = await db.insert(users).values({
      email: testEmail,
      passwordHash: testPassword,
      name: 'Test Manual Expiry User',
      role: 'student',
    }).returning();

    console.log(`✓ User created`);
    console.log(`  ID: ${user.id}`);
    console.log(`  Email: ${testEmail}`);
    console.log(`  Password: ${testPassword}\n`);

    // Step 2: Create password reset token
    console.log('Step 2: Creating password reset token...');
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

    await db.insert(passwordResetTokens).values({
      token,
      userId: user.id,
      expiresAt,
    });

    console.log(`✓ Token created`);
    console.log(`  Token: ${token}`);
    console.log(`  Expires At: ${expiresAt.toISOString()}\n`);

    // Step 3: Manually expire the token
    console.log('Step 3: Manually expiring token (simulating 1 hour passed)...');
    const expiredTime = new Date(Date.now() - 1000); // 1 second ago
    await db.update(passwordResetTokens)
      .set({ expiresAt: expiredTime })
      .where(eq(passwordResetTokens.token, token));

    console.log('✓ Token expired');
    console.log(`  New expiry: ${expiredTime.toISOString()}\n`);

    // Step 4: Provide instructions for manual testing
    console.log('========================================');
    console.log('MANUAL TESTING INSTRUCTIONS');
    console.log('========================================\n');
    console.log('1. Open browser and navigate to:');
    console.log(`   http://localhost:3000/auth/reset-password/confirm?token=${token}\n`);
    console.log('2. You should see the reset password form\n');
    console.log('3. Fill in the form:');
    console.log('   - New Password: NewPassword123!');
    console.log('   - Confirm Password: NewPassword123!\n');
    console.log('4. Click "Reset Password" button\n');
    console.log('5. EXPECTED RESULT:');
    console.log('   - Error message: "Invalid or expired reset link. Please request a new one."');
    console.log('   - Password should NOT be changed\n');
    console.log('6. To verify password was not changed, check database:\n');
    console.log(`   SELECT * FROM users WHERE id = '${user.id}';\n`);
    console.log('========================================\n');

    console.log('Test data ready for manual testing!');
    console.log('Press Ctrl+C when done testing to cleanup.\n');

    // Keep process alive
    process.on('SIGINT', async () => {
      console.log('\nCleaning up test data...');
      await db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, token));
      await db.delete(users).where(eq(users.id, user.id));
      console.log('✓ Test data cleaned up');
      console.log('\nFeature #25 manual test complete!');
      process.exit(0);
    });

    // Keep running
    await new Promise(() => {});

  } catch (error) {
    console.error('\n✗ Test failed with error:', error);
    process.exit(1);
  }
}

testPasswordResetTokenExpiryManual();
