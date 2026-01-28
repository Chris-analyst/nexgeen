import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestAdmin() {
  const email = 'test-admin-404@test.com';
  const password = 'test123';

  // Delete existing if any
  await db.delete(users).where(eq(users.email, email));

  // Create new
  const passwordHash = await bcrypt.hash(password, 10);
  const [newAdmin] = await db.insert(users).values({
    email,
    passwordHash,
    name: 'Test Admin 404',
    role: 'admin',
    emailVerified: true,
  }).returning();

  console.log('Created test admin user:');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('ID:', newAdmin.id);

  process.exit(0);
}

createTestAdmin().catch(console.error);
