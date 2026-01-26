import { config } from 'dotenv';
import { hash } from 'bcryptjs';

config();

async function createTestUser() {
  const { db } = await import('./lib/db/drizzle');
  const { users } = await import('./lib/db/schema');

  const hashedPassword = await hash('TestPassword123!', 10);

  // Create test user with unique email
  const testUser = {
    email: `test_reset_${Date.now()}@example.com`,
    passwordHash: hashedPassword,
    name: 'Reset Test User',
  };

  console.log('Creating test user:', testUser.email);

  try {
    const [user] = await db
      .insert(users)
      .values(testUser)
      .returning();

    console.log('✅ Test user created:', user.id);
    console.log('Email:', testUser.email);
    console.log('Password: TestPassword123!');

    return user;
  } catch (error: any) {
    if (error.code === '23505') { // Unique violation
      console.log('⚠️  User already exists, fetching existing...');
      const { eq } = await import('drizzle-orm');
      const [existing] = await db
        .select()
        .from(users)
        .where(eq(users.email, testUser.email));

      if (existing) {
        console.log('✅ Using existing user:', existing.id);
        return existing;
      }
    }
    throw error;
  }
}

createTestUser()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
