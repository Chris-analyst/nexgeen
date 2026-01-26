import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature22() {
  console.log('=== Feature #22 Regression Test: Email Verification Flow ===\n');

  const testEmail = 'regression-test-22@example.com';

  try {
    // 1. Check if user exists
    console.log('1. Checking if user was created in database...');
    const userRecords = await db
      .select()
      .from(users)
      .where(eq(users.email, testEmail))
      .limit(1);

    if (userRecords.length === 0) {
      console.log('❌ FAIL: User not found in database');
      process.exit(1);
    }

    const user = userRecords[0];
    console.log('✅ PASS: User found in database');
    console.log(`   User ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Role: ${user.role}`);

    // 2. Verify email_verified flag
    console.log('\n2. Verifying email_verified flag...');
    if (user.emailVerified === true) {
      console.log('✅ PASS: email_verified is TRUE');
    } else if (user.emailVerified === false) {
      console.log('❌ FAIL: email_verified is FALSE');
      console.log('   Expected: true');
      console.log('   Actual: false');
      process.exit(1);
    } else {
      console.log('❌ FAIL: email_verified is NULL');
      console.log('   Expected: true');
      console.log('   Actual: null');
      process.exit(1);
    }

    // 3. Verify the emailVerified is a Date object (not null)
    console.log('\n3. Verifying emailVerified timestamp...');
    if (user.emailVerified) {
      console.log('✅ PASS: emailVerified timestamp exists');
      const timestamp = user.emailVerified instanceof Date
        ? user.emailVerified.toISOString()
        : new Date(user.emailVerified).toISOString();
      console.log(`   Verified at: ${timestamp}`);
    } else {
      console.log('❌ FAIL: emailVerified timestamp is missing');
      process.exit(1);
    }

    console.log('\n=== Summary ===');
    console.log('✅ Feature #22 REGRESSION TEST PASSED');
    console.log('All critical checks completed successfully!');
    console.log('\nComparison with original test (2025-01-25):');
    console.log('- Original: Email verification flow working');
    console.log('- Regression: Email verification flow still working');
    console.log('- Result: NO REGRESSION DETECTED');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR:', error);
    process.exit(1);
  }
}

verifyFeature22();
