import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const email = 'test-190-regression@example.com';
const password = 'testpass123';

async function createTestUser() {
  // Check if user exists
  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    console.log('User already exists:', existing[0].id);
    process.exit(0);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const [user] = await db.insert(users).values({
    email,
    passwordHash: hashedPassword,
    name: 'Test User 190 Regression',
    role: 'student',
  }).returning();

  console.log('User created:', user.id);
  process.exit(0);
}

createTestUser().catch(console.error);
