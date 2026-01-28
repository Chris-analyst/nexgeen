import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestAdmin() {
  const email = 'test-admin-158@nexgeen.test';
  const password = 'TestAdmin123!';

  // Delete if exists
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing) {
    await db.delete(users).where(eq(users.email, email));
    console.log('Deleted existing admin:', existing.email);
  }

  // Create new
  const passwordHash = await bcrypt.hash(password, 10);
  const [newAdmin] = await db.insert(users).values({
    email,
    passwordHash,
    name: 'Test Admin 158',
    role: 'admin',
    emailVerified: true,
  }).returning();

  console.log('Created test admin user:', newAdmin.email);
  console.log('ID:', newAdmin.id);
  console.log('Password:', password);

  process.exit(0);
}

createTestAdmin().catch(console.error);
