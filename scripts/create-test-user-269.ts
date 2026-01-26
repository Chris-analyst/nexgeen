import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { hash } from 'bcryptjs';

/**
 * Create test user for Feature #269 virus scanning tests
 */
async function createTestUser() {
  const email = 'test-269@example.com';
  const password = await hash('password123', 10);

  try {
    // Check if user exists
    const existing = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, email)
    });

    if (existing) {
      console.log(`✅ Test user already exists: ${email}`);
      console.log(`   User ID: ${existing.id}`);
      return existing;
    }

    // Create new user
    const [newUser] = await db.insert(users).values({
      email,
      passwordHash: password,
      name: 'Test User 269',
      role: 'student',
      emailVerified: true
    }).returning();

    console.log(`✅ Created test user: ${email}`);
    console.log(`   User ID: ${newUser.id}`);
    console.log(`   Password: password123`);

    return newUser;
  } catch (error) {
    console.error('❌ Error creating test user:', error);
    throw error;
  }
}

createTestUser()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
