import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestUser197() {
  const email = 'test_feature_197@example.com';
  const password = 'password123';
  const name = 'Test User 197';

  console.log('Creating test user for Feature #197...');

  try {
    // Check if user already exists
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (existingUsers.length > 0) {
      console.log('Test user already exists:', existingUsers[0]);
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        email,
        passwordHash: hashedPassword,
        name,
      })
      .returning();

    console.log('✅ Test user created:', newUser);
    console.log('Email:', email);
    console.log('Password:', password);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test user:', error);
    process.exit(1);
  }
}

createTestUser197();
