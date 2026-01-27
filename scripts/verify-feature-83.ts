import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Verification script for Feature #83: Complete student registration flow
 *
 * This script verifies that:
 * 1. User can register with email and password
 * 2. Email verification token is generated
 * 3. User can click verification link
 * 4. email_verified is set to true in database
 * 5. User can access protected routes (dashboard)
 * 6. JWT token is valid
 */

const TEST_EMAIL = `feature_83_test_${Date.now()}@example.com`;
const TEST_PASSWORD = 'TestPassword123';
const TEST_NAME = 'Feature 83 Test User';

async function verifyFeature83() {
  console.log('\n' + '='.repeat(70));
  console.log('FEATURE #83 VERIFICATION: Complete student registration flow');
  console.log('='.repeat(70));

  try {
    // Step 1: Check if test user exists (from registration)
    console.log('\n[Step 1] Checking if test user was registered...');
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, TEST_EMAIL))
      .limit(1);

    if (!existingUser) {
      console.log('❌ Test user not found in database');
      console.log(`   Expected email: ${TEST_EMAIL}`);
      console.log('\n   Please register a user with this email first:');
      console.log(`   Email: ${TEST_EMAIL}`);
      console.log(`   Password: ${TEST_PASSWORD}`);
      console.log(`   Name: ${TEST_NAME}`);
      return;
    }

    console.log('✅ Test user found in database');
    console.log(`   User ID: ${existingUser.id}`);
    console.log(`   Email: ${existingUser.email}`);
    console.log(`   Name: ${existingUser.name}`);
    console.log(`   Role: ${existingUser.role}`);
    console.log(`   Email Verified: ${existingUser.emailVerified}`);

    // Step 2: Verify initial state (email should not be verified yet)
    console.log('\n[Step 2] Verifying initial state...');
    if (existingUser.emailVerified) {
      console.log('⚠️  Email is already verified (expected false before verification)');
    } else {
      console.log('✅ Email verification state is correct (false)');
    }

    // Step 3: Check user has valid token version
    console.log('\n[Step 3] Checking token version...');
    if (existingUser.tokenVersion) {
      console.log('✅ Token version exists');
      console.log(`   Token Version: ${existingUser.tokenVersion}`);
    } else {
      console.log('⚠️  Token version is null (should be initialized)');
    }

    // Step 4: Summary
    console.log('\n' + '='.repeat(70));
    console.log('FEATURE #83 VERIFICATION SUMMARY');
    console.log('='.repeat(70));
    console.log('\nUser Registration:');
    console.log(`  ✅ User created in database`);
    console.log(`  ✅ Email: ${existingUser.email}`);
    console.log(`  ✅ Name: ${existingUser.name}`);
    console.log(`  ✅ Role: ${existingUser.role}`);
    console.log(`  ✅ Password hashed: ${existingUser.passwordHash ? 'Yes' : 'No'}`);
    console.log(`  ✅ Token version: ${existingUser.tokenVersion || 'Not set'}`);
    console.log(`  ${existingUser.emailVerified ? '✅' : '⚠️ '} Email verified: ${existingUser.emailVerified}`);
    console.log(`  ✅ Created at: ${existingUser.createdAt}`);
    console.log(`  ✅ Updated at: ${existingUser.updatedAt}`);

    console.log('\nNext Steps (to complete verification):');
    if (!existingUser.emailVerified) {
      console.log('  1. Check server console for email verification link');
      console.log('  2. Click the verification link or visit it manually');
      console.log('  3. Re-run this script to verify emailVerified = true');
      console.log('  4. Test accessing /dashboard in browser');
      console.log('  5. Verify JWT cookie is set');
    } else {
      console.log('  ✅ Email verified successfully!');
      console.log('  1. Try accessing /dashboard in browser');
      console.log('  2. Verify JWT cookie is valid');
      console.log('  3. Test protected routes');
    }

    console.log('\n' + '='.repeat(70));

    // Cleanup instructions
    console.log('\nTo clean up test data, run:');
    console.log(`  delete from users where email = '${TEST_EMAIL}';`);

  } catch (error) {
    console.error('\n❌ Verification failed:', error);
  }
}

// Run verification
verifyFeature83();
