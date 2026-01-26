/**
 * Create test user for Feature #191 testing
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { randomUUID } from 'crypto';

async function createTestUser() {
  const userId = randomUUID();
  const passwordHash = await hashPassword('testpass123');

  const [user] = await db.insert(users).values({
    id: userId,
    name: 'Test User 191',
    email: 'testuser191@example.com',
    passwordHash,
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✅ Created test user:');
  console.log('   Email:', user.email);
  console.log('   Password: testpass123');
  console.log('   User ID:', user.id);

  process.exit(0);
}

createTestUser().catch(console.error);
