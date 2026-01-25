/**
 * Create test user for Feature #133 verification
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';

(async () => {
  try {
    const passwordHash = await hashPassword('password123');

    const [user] = await db.insert(users).values({
      email: 'feature133@example.com',
      passwordHash,
      name: 'Feature 133 Test User',
      role: 'student',
      emailVerified: true,
    }).returning();

    if (user) {
      console.log('✓ Test user created successfully');
      console.log('  Email:', user.email);
      console.log('  ID:', user.id);
      console.log('  Name:', user.name);
      console.log('\nYou can now login with:');
      console.log('  Email: feature133@example.com');
      console.log('  Password: password123');
    } else {
      console.log('✗ Failed to create user');
    }
  } catch (error) {
    console.error('Error creating test user:', error);
  } finally {
    process.exit(0);
  }
})();
