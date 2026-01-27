/**
 * Test script for Feature #93: Complete password reset flow
 *
 * This script creates a test user and verifies the complete password reset flow:
 * 1. Navigate to login
 * 2. Click 'Forgot Password'
 * 3. Enter registered email
 * 4. Submit form
 * 5. Check email inbox (console in dev mode)
 * 6. Open reset link
 * 7. Enter new password
 * 8. Confirm new password
 * 9. Submit form
 * 10. Verify password updated
 * 11. Login with new password
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';

const TEST_EMAIL = `feature93-test-${Date.now()}@example.com`;
const TEST_PASSWORD = 'originalpass123';
const NEW_PASSWORD = 'newpass12345';

async function setupTestUser() {
  console.log('========================================');
  console.log('SETTING UP TEST USER FOR FEATURE #93');
  console.log('========================================');

  // Check if user already exists
  const [existing] = await db.select().from(users).where(eq(users.email, TEST_EMAIL)).limit(1);

  if (existing) {
    console.log('Deleting existing test user...');
    await db.delete(users).where(eq(users.email, TEST_EMAIL));
  }

  // Create test user
  const passwordHash = await hashPassword(TEST_PASSWORD);
  const [user] = await db.insert(users).values({
    email: TEST_EMAIL,
    passwordHash,
    name: 'Feature 93 Test User',
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✅ Test user created successfully');
  console.log(`Email: ${TEST_EMAIL}`);
  console.log(`Original Password: ${TEST_PASSWORD}`);
  console.log(`User ID: ${user.id}`);
  console.log('========================================');
  console.log('');
  console.log('MANUAL TEST INSTRUCTIONS:');
  console.log('1. Navigate to http://localhost:3000/sign-in');
  console.log('2. Click "Forgot password?" link');
  console.log('3. Enter email: ' + TEST_EMAIL);
  console.log('4. Submit form');
  console.log('5. Check console for reset link');
  console.log('6. Click reset link');
  console.log('7. Enter new password: ' + NEW_PASSWORD);
  console.log('8. Confirm password: ' + NEW_PASSWORD);
  console.log('9. Submit form');
  console.log('10. Verify redirect to /sign-in');
  console.log('11. Login with new password: ' + NEW_PASSWORD);
  console.log('========================================');
  console.log('');
  console.log('CLEANUP COMMAND (run after testing):');
  console.log(`npx tsx cleanup-feature-93.ts`);
  console.log('========================================');
}

setupTestUser()
  .then(() => {
    console.log('\n✅ Setup complete. Ready to test Feature #93.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  });
