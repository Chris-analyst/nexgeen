import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { hashPassword } from '../lib/auth/session';
import { eq } from 'drizzle-orm';

async function main() {
  const email = 'test-reset-175-regression@example.com';
  const password = 'oldPassword123';

  // Check if test user exists
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing) {
    console.log('Test user already exists:', email);
    console.log('User ID:', existing.id);
    process.exit(0);
  }

  // Create test user
  const passwordHash = await hashPassword(password);
  const [newUser] = await db.insert(users).values({
    email,
    passwordHash,
    name: 'Test Reset User 175 Regression',
    role: 'student',
  }).returning();

  console.log('Test user created:', newUser.id);
  console.log('Email:', newUser.email);
  process.exit(0);
}

main().catch(console.error);
