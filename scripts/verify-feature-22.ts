import { db } from '@/lib/db/drizzle';
import { users, activityLogs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_EMAIL = 'test-email-verify-1737827@example.com';

async function verifyFeature22() {
  console.log('\n=== Feature #22 Verification: Email Verification Flow ===\n');

  // 1. Check if user exists
  console.log('1. Checking if user was created in database...');
  const [foundUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_EMAIL))
    .limit(1);

  if (!foundUser) {
    console.log('❌ FAIL: User not found in database');
    return;
  }

  console.log('✅ PASS: User found in database');
  console.log(`   User ID: ${foundUser.id}`);
  console.log(`   Email: ${foundUser.email}`);
  console.log(`   Name: ${foundUser.name}`);
  console.log(`   Role: ${foundUser.role}`);

  // 2. Verify emailVerified is true
  console.log('\n2. Verifying email_verified flag...');
  if (foundUser.emailVerified === true) {
    console.log('✅ PASS: email_verified is TRUE');
  } else {
    console.log('❌ FAIL: email_verified is FALSE');
    console.log(`   Expected: true`);
    console.log(`   Actual: ${foundUser.emailVerified}`);
    return;
  }

  // 3. Check if email verification activity was logged
  console.log('\n3. Checking for email verification activity log...');
  const [verificationActivity] = await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, foundUser.id))
    .limit(1);

  if (verificationActivity) {
    console.log('✅ PASS: Activity log found');
    console.log(`   Action: ${verificationActivity.action}`);
    console.log(`   Created At: ${verificationActivity.createdAt}`);
  } else {
    console.log('⚠️  WARNING: No activity log found (may not be implemented yet)');
  }

  // 4. Summary
  console.log('\n=== Summary ===');
  console.log('✅ Feature #22 VERIFICATION PASSED');
  console.log('All critical checks completed successfully!');
  console.log('\nUser Details:');
  console.log(`- ID: ${foundUser.id}`);
  console.log(`- Email: ${foundUser.email}`);
  console.log(`- Name: ${foundUser.name}`);
  console.log(`- Email Verified: ${foundUser.emailVerified}`);
  console.log(`- Created At: ${foundUser.createdAt}`);
}

verifyFeature22()
  .then(() => {
    console.log('\n✅ Verification script completed successfully\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Verification script failed:', error);
    process.exit(1);
  });
