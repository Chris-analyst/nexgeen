/**
 * Create a test user for Feature #157 verification
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';

const testEmail = `concurrent-ui-test-${Date.now()}@example.com`;

async function createTestUser() {
  console.log('Creating test user for UI verification...');
  console.log('Email:', testEmail);

  // Cleanup first
  await db.delete(users).where(eq(users.email, testEmail));

  // Create user
  const passwordHash = await hashPassword('TestPassword123');
  const [user] = await db.insert(users).values({
    email: testEmail,
    passwordHash,
    name: 'Concurrent Test User',
    role: 'student',
    emailVerified: false
  }).returning();

  console.log('✅ User created:', user.id);
  console.log('\nTest credentials:');
  console.log('Email:', testEmail);
  console.log('Password: TestPassword123');
  console.log('\nYou can now try to register with this email to see the error message.');
  console.log('To cleanup: DELETE FROM users WHERE email = \'' + testEmail + '\';');
}

createTestUser()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
