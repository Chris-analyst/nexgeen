import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestAdmin() {
  const email = 'test-admin-164@nexgeen.test';
  const password = 'TestAdmin123!';

  // Check if exists
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing) {
    console.log('Test admin already exists:', existing.email);
    console.log('ID:', existing.id);
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    const [newAdmin] = await db.insert(users).values({
      email,
      passwordHash,
      name: 'Test Admin 164',
      role: 'admin',
      emailVerified: true,
    }).returning();

    console.log('Created test admin user:', newAdmin.email);
    console.log('ID:', newAdmin.id);
    console.log('Password:', password);
  }

  process.exit(0);
}

createTestAdmin().catch(console.error);
