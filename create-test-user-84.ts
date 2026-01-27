import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const email = 'test_purchase_84@example.com';
  const password = await hash('TestPassword123!', 10);

  try {
    // Check if user exists
    const existing = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, email)
    });

    if (existing) {
      console.log('✅ Test user already exists:', email);
      console.log('User ID:', existing.id);
      return existing;
    }

    // Create new user
    const [newUser] = await db.insert(users).values({
      email,
      passwordHash: password,
      name: 'Test Purchase 84 User',
      role: 'student',
      emailVerified: true,
    }).returning();

    console.log('✅ Test user created successfully!');
    console.log('Email:', email);
    console.log('Password: TestPassword123!');
    console.log('User ID:', newUser.id);
    return newUser;
  } catch (error) {
    console.error('❌ Error creating test user:', error);
    process.exit(1);
  }
}

createTestUser().then(() => process.exit(0));
