import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';

async function ensureTestUser() {
  const [user] = await db.select().from(users).where(eq(users.email, 'test@example.com')).limit(1);

  if (!user) {
    console.log('Creating test user...');
    const passwordHash = await hashPassword('password123');
    await db.insert(users).values({
      email: 'test@example.com',
      passwordHash,
      name: 'Test User',
      role: 'student',
      emailVerified: true
    });
    console.log('Test user created successfully');
  } else {
    console.log('Test user already exists');
  }

  process.exit(0);
}

ensureTestUser().catch(console.error);
