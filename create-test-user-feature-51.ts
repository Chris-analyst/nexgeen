import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestUser() {
  const email = 'feature51-test@example.com';
  const password = 'testpass123';

  // Check if user exists
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    console.log('Test user already exists:', existing.id);
    process.exit(0);
  }

  const passwordHash = await hashPassword(password);

  const [user] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name: 'Feature 51 Test User',
      role: 'student',
      emailVerified: true
    })
    .returning();

  console.log('Created test user:', user.id);
  console.log('Email:', email);
  console.log('Password:', password);
}

createTestUser().catch(console.error);
