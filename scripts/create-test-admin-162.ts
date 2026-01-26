import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hash } from 'bcryptjs';

async function createTestAdmin() {
  const email = 'feature162-admin@nexgeen.test';
  const password = 'AdminTest123!';
  const name = 'Feature 162 Test Admin';

  // Check if user already exists
  const existing = await db.select().from(users).where(
    eq(users.email, email)
  );

  if (existing.length > 0) {
    console.log('Admin user already exists:', email);
    console.log('Password:', password);
    return existing[0];
  }

  // Create new admin user
  const passwordHash = await hash(password, 10);
  const newUser = await db.insert(users).values({
    email,
    passwordHash,
    name,
    role: 'admin',
    emailVerified: true,
  }).returning();

  console.log('✓ Created admin user:', email);
  console.log('  Password:', password);
  console.log('  User ID:', newUser[0].id);

  return newUser[0];
}

createTestAdmin().catch(console.error);
