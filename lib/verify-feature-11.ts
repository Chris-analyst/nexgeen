import { db } from '@/lib/db/drizzle';
import { users, activityLogs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature11() {
  console.log('=== Feature #11 Verification: User Registration ===\n');

  const testEmail = 'test-feature-11@example.com';

  // 1. Check if user exists in database
  console.log('1. Checking if user was created in database...');
  const [foundUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail))
    .limit(1);

  if (!foundUser) {
    console.log('❌ FAIL: User not found in database');
    return false;
  }

  console.log('✅ PASS: User found in database');
  console.log('   User ID:', foundUser.id);
  console.log('   Email:', foundUser.email);
  console.log('   Name:', foundUser.name);
  console.log('   Role:', foundUser.role);
  console.log('   Email Verified:', foundUser.emailVerified);
  console.log('   Created At:', foundUser.createdAt);

  // 2. Verify password was hashed
  console.log('\n2. Verifying password was hashed...');
  if (foundUser.passwordHash) {
    console.log('✅ PASS: Password hash exists');
    console.log('   Hash length:', foundUser.passwordHash.length);
    console.log('   Hash starts with:', foundUser.passwordHash.substring(0, 10) + '...');
  } else {
    console.log('❌ FAIL: Password hash is missing');
    return false;
  }

  // 3. Check if activity log was created
  console.log('\n3. Checking if sign-up activity was logged...');
  const [signUpActivity] = await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, foundUser.id))
    .limit(1);

  if (!signUpActivity) {
    console.log('❌ FAIL: Activity log not found');
    return false;
  }

  console.log('✅ PASS: Activity log found');
  console.log('   Action:', signUpActivity.action);
  console.log('   Entity Type:', signUpActivity.entityType);
  console.log('   Created At:', signUpActivity.createdAt);

  // 4. Verify user data integrity
  console.log('\n4. Verifying user data integrity...');

  const checks = [
    { name: 'Email matches', pass: foundUser.email === testEmail },
    { name: 'Name is set', pass: foundUser.name === 'Test User Feature 11' },
    { name: 'Role is student', pass: foundUser.role === 'student' },
    { name: 'Email verified is false', pass: foundUser.emailVerified === false },
    { name: 'Password hash is not plain text', pass: foundUser.passwordHash !== 'testPassword123' },
    { name: 'Created at is set', pass: foundUser.createdAt !== null },
    { name: 'Updated at is set', pass: foundUser.updatedAt !== null },
  ];

  let allPassed = true;
  checks.forEach(check => {
    if (check.pass) {
      console.log(`✅ PASS: ${check.name}`);
    } else {
      console.log(`❌ FAIL: ${check.name}`);
      allPassed = false;
    }
  });

  console.log('\n=== Summary ===');
  if (allPassed) {
    console.log('✅ Feature #11 VERIFICATION PASSED');
    console.log('All checks completed successfully!');
    return true;
  } else {
    console.log('❌ Feature #11 VERIFICATION FAILED');
    console.log('Some checks did not pass.');
    return false;
  }
}

verifyFeature11()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Error during verification:', error);
    process.exit(1);
  });
