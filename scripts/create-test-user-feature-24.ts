import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { hashPassword } from '../lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestUser() {
  const email = 'feature-24-test@example.com';
  const password = 'OldPass123';

  // Check if user exists
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing) {
    console.log('User already exists:', email);
    console.log('User ID:', existing.id);
    return;
  }

  // Create user
  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(users).values({
    email,
    passwordHash,
    name: 'Feature 24 Test User',
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✅ Test user created successfully');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', user.id);
  console.log('');
  console.log('You can now use this user to test password reset functionality.');
}

createTestUser().catch(console.error);
