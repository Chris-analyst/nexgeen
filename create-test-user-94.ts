import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestUser94() {
  const email = 'delete-test-94-feature@example.com';
  const password = 'TestPass123';

  // Check if user exists
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    console.log('✅ Test user already exists:', email);
    console.log('User ID:', existing[0].id);
    return existing[0];
  }

  // Create user
  const passwordHash = await hashPassword(password);
  const [newUser] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name: 'Delete Test User 94',
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log('✅ Test user created successfully');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', newUser.id);
  return newUser;
}

createTestUser94()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
