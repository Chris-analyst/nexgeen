import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';
import { eq } from 'drizzle-orm';

async function main() {
  const email = 'test-jwt-expiration@example.com';
  const password = 'TestPassword123';

  // Check if user exists
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing) {
    console.log('User already exists:', existing.email);
    console.log('User ID:', existing.id);
    process.exit(0);
  }

  // Create user
  const passwordHash = await hashPassword(password);
  const [newUser] = await db.insert(users).values({
    email,
    passwordHash,
    name: 'JWT Test User',
    role: 'student',
  }).returning();

  console.log('✅ Test user created successfully');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', newUser.id);
}

main().catch(console.error);
