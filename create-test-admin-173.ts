import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestAdmin() {
  const email = 'feature173-admin@test.com';
  const password = 'test173456';

  // Delete existing user if any
  await db.delete(users).where(eq(users.email, email));

  const passwordHash = await bcrypt.hash(password, 10);

  await db.insert(users).values({
    email,
    passwordHash,
    name: 'Feature 173 Test Admin',
    role: 'admin',
    emailVerified: true
  });

  console.log('Created test admin user:');
  console.log('Email:', email);
  console.log('Password:', password);
  process.exit(0);
}

createTestAdmin().catch(console.error);
